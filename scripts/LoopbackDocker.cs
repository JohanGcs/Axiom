// Supabase CLI 3 passes "-p host:container". Windows Docker Desktop may
// disregard bridge defaults, so bind each published port explicitly.
using System;
using System.Diagnostics;
using System.Linq;
using System.Text.RegularExpressions;

class LoopbackDocker {
    static string Quote(string value) {
        // Escape backslashes before embedded quotes and before the closing quote.
        return "\"" + Regex.Replace(value, @"(\\*)(\""|$)", m =>
            new string('\\', 2 * m.Groups[1].Length) +
            (m.Groups[2].Length == 0 ? "" : "\\\"")) + "\"";
    }

    static int Main(string[] args) {
        if (args.Length > 0 && (args[0] == "run" || args[0] == "create")) {
            for (int i = 0; i < args.Length; ++i) {
                if (args[i] != "-p" && args[i] != "--publish") continue;
                if (++i >= args.Length || !Regex.IsMatch(args[i], @"^\d+:\d+(/tcp|/udp)?$")) return 2;
                args[i] = "127.0.0.1:" + args[i];
            }
        }
        var start = new ProcessStartInfo(Environment.GetEnvironmentVariable("AXIOM_DOCKER"),
            string.Join(" ", args.Select(Quote))) { UseShellExecute = false };
        using (var process = Process.Start(start)) {
            process.WaitForExit();
            return process.ExitCode;
        }
    }
}
