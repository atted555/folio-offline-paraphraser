import SwiftUI
import WebKit
import UniformTypeIdentifiers

struct Draft: FileDocument {
    static var readableContentTypes: [UTType] { [.plainText] }
    var text: String
    init(_ text: String) {self.text=text}
    init(configuration: ReadConfiguration) throws {
        text=String(decoding:configuration.file.regularFileContents ?? Data(),as:UTF8.self)
    }
    func fileWrapper(configuration: WriteConfiguration) throws -> FileWrapper {
        FileWrapper(regularFileWithContents:Data(text.utf8))
    }
}

@MainActor final class Editor: NSObject, ObservableObject, WKNavigationDelegate, WKUIDelegate {
    let view: WKWebView
    @Published var output=Draft("")
    @Published var saving=false
    @Published var message=""
    override init(){
        let config=WKWebViewConfiguration()
        config.websiteDataStore=WKWebsiteDataStore.nonPersistent()
        view=WKWebView(frame:.zero,configuration:config)
        super.init()
        view.navigationDelegate=self
        view.uiDelegate=self
        #if SWIFT_PACKAGE
        let bundle=Bundle.module
        #else
        let bundle=Bundle.main
        #endif
        guard let url=bundle.url(forResource:"Folio",withExtension:"html"),
              let html=try? String(contentsOf:url,encoding:.utf8)
        else {message="The bundled editor is missing.";return}
        view.loadHTMLString(html,baseURL:nil)
    }
    func webView(_ webView: WKWebView,decidePolicyFor action:WKNavigationAction,
                 decisionHandler:@escaping (WKNavigationActionPolicy)->Void){
        decisionHandler(action.request.url?.absoluteString=="about:blank" ? .allow : .cancel)
    }
    func webView(_ webView: WKWebView,runJavaScriptConfirmPanelWithMessage text:String,
                 initiatedByFrame frame:WKFrameInfo,completionHandler:@escaping (Bool)->Void){
        guard let root=webView.window?.rootViewController,root.presentedViewController==nil else {completionHandler(false);return}
        let alert=UIAlertController(title:"Folio",message:text,preferredStyle:.alert)
        alert.addAction(UIAlertAction(title:"Cancel",style:.cancel){_ in completionHandler(false)})
        alert.addAction(UIAlertAction(title:"Replace",style:.destructive){_ in completionHandler(true)})
        root.present(alert,animated:true)
    }
    func export(){
        view.evaluateJavaScript("document.getElementById('output').value"){[weak self] value,_ in
            guard let text=value as? String,!text.isEmpty else {self?.message="Add a draft first.";return}
            self?.message="";self?.output=Draft(text);self?.saving=true
        }
    }
}
struct Surface: UIViewRepresentable {
    let editor:Editor
    func makeUIView(context: Context) -> WKWebView { editor.view }
    func updateUIView(_ view: WKWebView,context: Context){}
}
@main struct Folio: App {
    @StateObject private var editor=Editor()
    var body: some Scene {
        WindowGroup {
            VStack(spacing:0) {
                Surface(editor:editor)
                if !editor.message.isEmpty {Text(editor.message).font(.footnote)}
                Button("Save rewrite as text"){editor.export()}.padding(10)
            }
            .fileExporter(isPresented:$editor.saving,document:editor.output,contentType:.plainText,defaultFilename:"Folio-Rewrite"){
                result in
                editor.output=Draft("")
                if case .failure = result { editor.message="Unable to save the file." }
            }
        }
    }
}
