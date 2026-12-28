"use strict";

/**
 * Driver puro Node.js + PowerShell (winspool.drv) para envio de bytes RAW
 * ESC/POS pelo Windows Spooler sem precisar compilar addons nativos C++.
 * Implementa a interface esperada por `node-thermal-printer` (`getPrinter`,
 * `getPrinters` e `printDirect`).
 */

const { execFileSync, execFile } = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const CSHARP_RAW_HELPER = `
using System;
using System.Runtime.InteropServices;

public class RawPrinterHelper {
  [StructLayout(LayoutKind.Sequential, CharSet = CharSet.Unicode)]
  public class DOCINFOW {
    [MarshalAs(UnmanagedType.LPWStr)] public string pDocName;
    [MarshalAs(UnmanagedType.LPWStr)] public string pOutputFile;
    [MarshalAs(UnmanagedType.LPWStr)] public string pDataType;
  }

  [DllImport("winspool.drv", EntryPoint = "OpenPrinterW", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern bool OpenPrinter(string szPrinter, out IntPtr hPrinter, IntPtr pd);

  [DllImport("winspool.drv", SetLastError = true)]
  public static extern bool ClosePrinter(IntPtr hPrinter);

  [DllImport("winspool.drv", EntryPoint = "StartDocPrinterW", SetLastError = true, CharSet = CharSet.Unicode)]
  public static extern bool StartDocPrinter(IntPtr hPrinter, int level, [In] DOCINFOW di);

  [DllImport("winspool.drv", SetLastError = true)]
  public static extern bool EndDocPrinter(IntPtr hPrinter);

  [DllImport("winspool.drv", SetLastError = true)]
  public static extern bool StartPagePrinter(IntPtr hPrinter);

  [DllImport("winspool.drv", SetLastError = true)]
  public static extern bool EndPagePrinter(IntPtr hPrinter);

  [DllImport("winspool.drv", SetLastError = true)]
  public static extern bool WritePrinter(IntPtr hPrinter, byte[] pBytes, int dwCount, out int dwWritten);

  public static bool PrinterExists(string printerName) {
    IntPtr hPrinter;
    if (!OpenPrinter(printerName, out hPrinter, IntPtr.Zero)) {
      return false;
    }
    ClosePrinter(hPrinter);
    return true;
  }

  public static void SendBytes(string printerName, byte[] bytes, string docName) {
    IntPtr hPrinter;
    if (!OpenPrinter(printerName, out hPrinter, IntPtr.Zero)) {
      throw new Exception("OpenPrinter falhou para '" + printerName + "' (Win32=" + Marshal.GetLastWin32Error() + ")");
    }
    try {
      var di = new DOCINFOW { pDocName = docName, pDataType = "RAW" };
      if (!StartDocPrinter(hPrinter, 1, di)) {
        throw new Exception("StartDocPrinter falhou (Win32=" + Marshal.GetLastWin32Error() + ")");
      }
      try {
        if (!StartPagePrinter(hPrinter)) {
          throw new Exception("StartPagePrinter falhou (Win32=" + Marshal.GetLastWin32Error() + ")");
        }
        try {
          int written;
          if (!WritePrinter(hPrinter, bytes, bytes.Length, out written) || written != bytes.Length) {
            throw new Exception("WritePrinter falhou (Win32=" + Marshal.GetLastWin32Error() + ")");
          }
        } finally {
          EndPagePrinter(hPrinter);
        }
      } finally {
        EndDocPrinter(hPrinter);
      }
    } finally {
      ClosePrinter(hPrinter);
    }
  }
}
`;

function psEscape(str) {
  return String(str).replace(/'/g, "''");
}

function getPrinter(printerName) {
  if (!printerName) return null;
  const script = `
Add-Type -TypeDefinition @'
${CSHARP_RAW_HELPER}
'@
if ([RawPrinterHelper]::PrinterExists('${psEscape(printerName)}')) {
  Write-Output 'OK'
} else {
  exit 1
}
`;
  try {
    const out = execFileSync(
      "powershell.exe",
      ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script],
      { encoding: "utf8", windowsHide: true },
    );
    if (out && out.includes("OK")) {
      return { name: printerName, status: [], attributes: ["RAW-ONLY"] };
    }
    return null;
  } catch {
    return null;
  }
}

function getPrinters() {
  return [];
}

function printDirect({ data, printer, docname, success, error }) {
  const tmpFile = path.join(
    os.tmpdir(),
    `devora-escpos-${Date.now()}-${Math.random().toString(36).slice(2)}.bin`,
  );
  try {
    fs.writeFileSync(tmpFile, Buffer.isBuffer(data) ? data : Buffer.from(data));
  } catch (err) {
    if (error) error(err);
    return;
  }

  const doc = docname || "DevoraFood Comanda";
  const script = `
$ErrorActionPreference = 'Stop'
Add-Type -TypeDefinition @'
${CSHARP_RAW_HELPER}
'@
$bytes = [System.IO.File]::ReadAllBytes('${psEscape(tmpFile)}')
[RawPrinterHelper]::SendBytes('${psEscape(printer)}', $bytes, '${psEscape(doc)}')
`;

  execFile(
    "powershell.exe",
    ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script],
    { windowsHide: true },
    (err, _stdout, stderr) => {
      try {
        if (fs.existsSync(tmpFile)) fs.unlinkSync(tmpFile);
      } catch {
        // ignora erro de limpeza do arquivo temporário
      }
      if (err) {
        if (error) error(new Error(stderr?.trim() || err.message));
      } else if (success) {
        success(Date.now());
      }
    },
  );
}

module.exports = {
  getPrinter,
  getPrinters,
  printDirect,
};
