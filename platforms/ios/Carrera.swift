import UIKit
import WebKit

@main
final class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?
    func application(_ application: UIApplication,
                     didFinishLaunchingWithOptions options: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        let w = UIWindow(frame: UIScreen.main.bounds)
        w.rootViewController = Carrera()
        w.makeKeyAndVisible()
        window = w
        return true
    }
}

final class Carrera: UIViewController, WKNavigationDelegate, WKScriptMessageHandler {
    override var preferredStatusBarStyle: UIStatusBarStyle { .lightContent }

    override func viewDidLoad() {
        super.viewDidLoad()
        view.backgroundColor = UIColor(red: 0.04, green: 0.05, blue: 0.07, alpha: 1)
        let config = WKWebViewConfiguration()
        config.allowsInlineMediaPlayback = true
        config.mediaTypesRequiringUserActionForPlayback = []
        config.userContentController.add(self, name: "guardar")
        let game = WKWebView(frame: .zero, configuration: config)
        game.navigationDelegate = self
        game.isOpaque = false
        game.scrollView.contentInsetAdjustmentBehavior = .never
        game.translatesAutoresizingMaskIntoConstraints = false
        view.addSubview(game)
        let safe = view.safeAreaLayoutGuide
        NSLayoutConstraint.activate([
            game.topAnchor.constraint(equalTo: safe.topAnchor),
            game.bottomAnchor.constraint(equalTo: safe.bottomAnchor),
            game.leadingAnchor.constraint(equalTo: safe.leadingAnchor),
            game.trailingAnchor.constraint(equalTo: safe.trailingAnchor)
        ])
        guard let file = Bundle.main.url(forResource: "index", withExtension: "html", subdirectory: "Juego")
        else { fatalError("Incluye la carpeta Juego en los recursos de la aplicación") }
        game.loadFileURL(file, allowingReadAccessTo: file.deletingLastPathComponent())
    }

    func webView(_ webView: WKWebView, decidePolicyFor action: WKNavigationAction,
                 decisionHandler: @escaping (WKNavigationActionPolicy) -> Void) {
        decisionHandler(action.request.url?.isFileURL == true ? .allow : .cancel)
    }

    func userContentController(_ controller: WKUserContentController, didReceive message: WKScriptMessage) {
        guard message.frameInfo.isMainFrame, message.frameInfo.request.url?.isFileURL == true,
              let data = message.body as? [String: String], let name = data["filename"],
              name.range(of: #"^Soy-Leyenda(-T[0-9]+-R[0-9]+[.]json|[.]txt)$"#, options: .regularExpression) != nil,
              let text = data["text"], text.utf8.count <= 2000000 else { return }
        let url = FileManager.default.temporaryDirectory.appendingPathComponent(name)
        do {
            try text.write(to: url, atomically: true, encoding: .utf8)
            present(UIDocumentPickerViewController(forExporting: [url], asCopy: true), animated: true)
        } catch {
            let alert = UIAlertController(title: "No se pudo guardar la copia",
                                          message: error.localizedDescription, preferredStyle: .alert)
            alert.addAction(UIAlertAction(title: "Cerrar", style: .default))
            present(alert, animated: true)
        }
    }
}
