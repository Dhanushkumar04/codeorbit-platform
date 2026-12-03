$ErrorActionPreference = 'Stop'

$proc = Start-Process -FilePath "npx.cmd" -ArgumentList "next", "start", "-p", "3101" -WorkingDirectory "d:\Orbit\apps\web" -PassThru -WindowStyle Hidden
try {
    $ready = $false
    for ($i = 0; $i -lt 20; $i++) {
        try {
            $r = Invoke-RestMethod -Uri "http://localhost:3101/api/languages" -TimeoutSec 2
            if ($r.languages.Count -eq 10) { $ready = $true; break }
        } catch {
            Start-Sleep -Milliseconds 500
        }
    }
    if (-not $ready) { throw "Next.js server did not become ready on port 3101" }
    Write-Output "SERVER_READY: 10 languages registered"

    $tests = @(
        # Test A: Phase 2 Hello World
        @{ name = "PHP Hello"; language = "php"; sourceCode = '<?php echo "Hello, PHP!\n";'; stdin = "" },
        @{ name = "TypeScript Hello"; language = "typescript"; sourceCode = 'const msg: string = "Hello, TypeScript!"; console.log(msg);'; stdin = "" },
        @{ name = "C# Hello"; language = "csharp"; sourceCode = 'using System; class Program { static void Main() { Console.WriteLine("Hello, C#!"); } }'; stdin = "" },
        @{ name = "Go Hello"; language = "go"; sourceCode = "package main`nimport `"fmt`"`nfunc main() { fmt.Println(`"Hello, Go!`") }"; stdin = "" },
        @{ name = "Rust Hello"; language = "rust"; sourceCode = 'fn main() { println!("Hello, Rust!"); }'; stdin = "" },

        # Test B: Phase 2 Stdin
        @{ name = "PHP Stdin"; language = "php"; sourceCode = '<?php $n = trim(fgets(STDIN)); echo "Hello, " . $n . "!\n";'; stdin = "Batman`n" },
        @{ name = "TypeScript Stdin"; language = "typescript"; sourceCode = 'declare function require(name: string): { readFileSync(fd: number, enc: string): string }; const fs = require("fs"); const n: string = fs.readFileSync(0, "utf8").trim(); console.log(`Hello, ${n}!`);'; stdin = "CodeOrbit`n" },
        @{ name = "C# Stdin"; language = "csharp"; sourceCode = 'using System; class Program { static void Main() { string n = Console.ReadLine() ?? ""; Console.WriteLine($"Hello, {n}!"); } }'; stdin = "Batman`n" },
        @{ name = "Go Stdin"; language = "go"; sourceCode = "package main`nimport (`"bufio`"; `"fmt`"; `"os`")`nfunc main() { s := bufio.NewScanner(os.Stdin); if s.Scan() { fmt.Printf(`"Hello, %s!\n`", s.Text()) } }"; stdin = "Gopher`n" },
        @{ name = "Rust Stdin"; language = "rust"; sourceCode = 'use std::io::{self, Read}; fn main() { let mut s = String::new(); io::stdin().read_to_string(&mut s).unwrap(); println!("Hello, {}!", s.trim()); }'; stdin = "Ferris`n" },

        # Test C: Runtime Error
        @{ name = "Rust Runtime Error"; language = "rust"; sourceCode = 'fn main() { panic!("boom"); }'; stdin = "" },

        # Test D: Compilation Errors
        @{ name = "TypeScript Compile Error"; language = "typescript"; sourceCode = 'const x: number = "not a number";'; stdin = "" },
        @{ name = "Go Compile Error"; language = "go"; sourceCode = "package main`nfunc main() { undefined_var }"; stdin = "" },
        @{ name = "Rust Compile Error"; language = "rust"; sourceCode = "fn main() { let x: i32 = `"bad`"; }"; stdin = "" },

        # Test E: Phase 1 Regression
        @{ name = "Python Regression"; language = "python"; sourceCode = 'print("Python OK")'; stdin = "" },
        @{ name = "C Regression"; language = "c"; sourceCode = "#include <stdio.h>`nint main(){ printf(`"C OK\n`"); return 0; }"; stdin = "" },
        @{ name = "C++ Regression"; language = "cpp"; sourceCode = "#include <iostream>`nint main(){ std::cout << `"C++ OK`" << std::endl; return 0; }"; stdin = "" },
        @{ name = "Java Regression"; language = "java"; sourceCode = 'public class Main { public static void main(String[] args) { System.out.println("Java OK"); } }'; stdin = "" },
        @{ name = "JS Regression"; language = "javascript"; sourceCode = 'console.log("JS OK");'; stdin = "" }
    )

    foreach ($t in $tests) {
        $body = @{ language = $t.language; sourceCode = $t.sourceCode; stdin = $t.stdin } | ConvertTo-Json
        $res = Invoke-RestMethod -Uri "http://localhost:3101/api/execute" -Method Post -ContentType "application/json" -Body $body -TimeoutSec 25
        $out = ($res.stdout -replace "`r?`n", " ").Trim()
        $err = ($res.stderr -replace "`r?`n", " ").Trim()
        $comp = ($res.compileOutput -replace "`r?`n", " ").Trim()
        if ($comp.Length -gt 120) { $comp = $comp.Substring(0, 120) + "..." }
        if ($err.Length -gt 120) { $err = $err.Substring(0, 120) + "..." }
        Write-Output "$($t.name) => status=$($res.status) | time=$($res.executionTimeMs)ms | stdout='$out' | stderr='$err' | compile='$comp'"
    }
}
finally {
    if ($proc -and -not $proc.HasExited) {
        Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
    }
}
