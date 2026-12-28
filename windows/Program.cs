// The only page is compiled into this executable. No remote navigation or native script bridge.
using System;
using System.IO;
using System.Reflection;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

sealed class Folio : Form {
    const int keyId = 130;
    [DllImport("user32.dll")] static extern bool RegisterHotKey(IntPtr handle, int id, uint modifiers, uint key);
    [DllImport("user32.dll")] static extern bool UnregisterHotKey(IntPtr handle, int id);
    readonly WebView2 view = new WebView2 { Dock = DockStyle.Fill };
    readonly bool test;
    readonly Timer watchdog = new Timer { Interval = 30000 };
    bool registered;
    public Folio(bool selfTest) {
        test = selfTest;
        Text = "Folio  ·  Offline paraphraser";
        Width = 1160; Height = 860;
        MinimumSize = new System.Drawing.Size(360,520);
        StartPosition = FormStartPosition.CenterScreen;
        Controls.Add(view);
        Shown += Start;
        FormClosed += (s,e) => { if (registered) UnregisterHotKey(Handle,keyId); watchdog.Dispose(); };
    }
    protected override void WndProc(ref Message m) {
        if (m.Msg == 0x0312 && m.WParam.ToInt32() == keyId) {
            if (WindowState == FormWindowState.Minimized) WindowState = FormWindowState.Normal;
            Show(); Activate(); view.Focus();
        }
        base.WndProc(ref m);
    }
    void Fail(string message, int code=1) {
        Environment.ExitCode=code;
        if (!test) MessageBox.Show(this,message,"Folio",MessageBoxButtons.OK,MessageBoxIcon.Information);
        Close();
    }
    async void Start(object sender, EventArgs args) {
        try {
            if (test) {
                watchdog.Tick += (s,e) => Fail("Test timed out.");
                watchdog.Start();
            } else {
                registered=RegisterHotKey(Handle,keyId,0x4003,0x46);
                if(registered) Text += "  ·  Ctrl + Alt + F";
            }
            var folder=Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
                                    "FolioOffline","WebView");
            var env=await CoreWebView2Environment.CreateAsync(null,folder);
            var options=env.CreateCoreWebView2ControllerOptions();
            options.IsInPrivateModeEnabled=true;
            await view.EnsureCoreWebView2Async(env,options);
            var core=view.CoreWebView2;
            core.Settings.IsPasswordAutosaveEnabled=false;
            core.Settings.IsGeneralAutofillEnabled=false;
            core.Settings.AreHostObjectsAllowed=false;
            core.Settings.IsWebMessageEnabled=false;
            core.Settings.AreBrowserAcceleratorKeysEnabled=false;
            core.NewWindowRequested += (s,e) => e.Handled=true;
            bool firstNavigation=true;
            core.NavigationStarting += (s,e) => {
                if(firstNavigation && (e.Uri=="about:blank" || e.Uri.StartsWith("data:text/html",StringComparison.OrdinalIgnoreCase))){
                    firstNavigation=false;return;
                }
                e.Cancel=true;
            };
            core.DownloadStarting += (s,e) => {
                e.Cancel=true;
                if(test || !e.DownloadOperation.Uri.StartsWith("blob:",StringComparison.Ordinal))return;
                using (var dialog=new SaveFileDialog()) {
                    bool md=e.ResultFilePath.EndsWith(".md",StringComparison.OrdinalIgnoreCase);
                    dialog.FileName=md?"Folio-Rewrite.md":"Folio-Rewrite.txt";
                    dialog.Filter=md?"Markdown (*.md)|*.md":"Plain text (*.txt)|*.txt";
                    if(dialog.ShowDialog(this)==DialogResult.OK) {
                        e.ResultFilePath=dialog.FileName; e.Handled=true; e.Cancel=false;
                    }
                }
            };
            core.NavigationCompleted += async (s,e) => {
                if(!e.IsSuccess){ Fail("Could not load the bundled editor.",100+(int)e.WebErrorStatus);return; }
                if(!test)return;
                try {
                    var result=await core.ExecuteScriptAsync(@"(()=>{
                      const by=id=>document.getElementById(id);
                      by('example').click();
                      if(!by('output').value.startsWith('We do not need'))return false;
                      by('targetWords').value='1'; by('fit').click();
                      if(!by('targetNote').textContent.includes('over'))return false;
                      by('clearAll').click();
                      return !by('draft').value && !by('output').value;
                    })()");
                    if(result!="true") { Fail("Editor test failed.",result=="false"?31:32);return; }
                    Environment.ExitCode=0;Close();
                } catch { Fail("WebView test failed.",33); }
            };
            using(var stream=Assembly.GetExecutingAssembly().GetManifestResourceStream("Folio.html"))
            using(var reader=new StreamReader(stream))core.NavigateToString(reader.ReadToEnd());
        } catch (Exception e) {
            Fail("Folio needs Microsoft Edge WebView2 Runtime. You can also open Folio-Offline.html directly in a desktop browser.",e is WebView2RuntimeNotFoundException?40:Math.Abs(e.HResult%10000)+200);
        }
    }
    [STAThread] static int Main(string[] args) {
        bool test = args.Length==1 && args[0]=="--self-test";
        Environment.ExitCode=test?1:0;
        Application.EnableVisualStyles();
        Application.SetCompatibleTextRenderingDefault(false);
        Application.Run(new Folio(test));
        return Environment.ExitCode;
    }
}
