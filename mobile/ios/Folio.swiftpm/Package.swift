// swift-tools-version: 5.9
import PackageDescription
import AppleProductTypes
let package = Package(
    name: "Folio",
    platforms: [.iOS("17.0")],
    products: [
        .iOSApplication(name: "Folio", targets: ["AppModule"], bundleIdentifier: "org.folio.offline",
            teamIdentifier: "", displayVersion: "0.3.0", bundleVersion: "3",
            appIcon: .placeholder(icon: .pencil), accentColor: .presetColor(.green),
            supportedDeviceFamilies: [.phone, .pad],
            supportedInterfaceOrientations: [.portrait, .landscapeLeft, .landscapeRight, .portraitUpsideDown(.when(deviceFamilies: [.pad]))])
    ],
    targets: [.executableTarget(name: "AppModule",path: ".",resources: [.copy("Folio.html")])]
)
