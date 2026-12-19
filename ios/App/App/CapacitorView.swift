import SwiftUI
import Capacitor

public struct CapacitorView: UIViewControllerRepresentable {
    public func makeUIViewController(context: Context) -> CAPBridgeViewController {
        CookapliBridgeViewController()
    }

    public func updateUIViewController(_ vc: CAPBridgeViewController, context: Context) {}
}

/// Cookapli = plusieurs pages (cookapli/, friscan/, recettes/), pas une appli d'une seule page.
/// Le routeur d'origine de Capacitor renvoie l'index.html RACINE pour toute adresse sans extension
/// (ex. ../recettes/#possibles) : sur iPhone, chaque lien vers un dossier ouvrait la page d'entrée
/// (écran bleu-vert vide, retours TestFlight du 18/12/2026). Ici, un dossier sert son propre index.html,
/// comme sur Android et sur le site.
class CookapliBridgeViewController: CAPBridgeViewController {
    override func router() -> Router {
        CookapliRouter()
    }
}

struct CookapliRouter: Router {
    var basePath: String = ""

    func route(for path: String) -> String {
        if !URL(fileURLWithPath: path).pathExtension.isEmpty {
            return basePath + path
        }
        let dossier = path.hasSuffix("/") ? path : path + "/"
        let index = basePath + dossier + "index.html"
        if FileManager.default.fileExists(atPath: index) {
            return index
        }
        return basePath + "/index.html"
    }
}
