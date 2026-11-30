import CoreGraphics
import Foundation
import ImageIO
import UniformTypeIdentifiers

let input = URL(fileURLWithPath: CommandLine.arguments[1], isDirectory: true)
let output = URL(fileURLWithPath: CommandLine.arguments[2], isDirectory: true)
let index = URL(fileURLWithPath: CommandLine.arguments[3])
let names = try JSONDecoder().decode([String].self, from: Data(contentsOf: index))
try FileManager.default.createDirectory(at: output, withIntermediateDirectories: true, attributes: [.posixPermissions: 0o700])
let width = 3840
let height = 2160
let color = CGColor(red: 0, green: 0, blue: 0, alpha: 1)

for name in names {
    try autoreleasepool {
        let destination = output.appendingPathComponent(name)
        if FileManager.default.fileExists(atPath: destination.path) { return }
        guard name.range(of: "^[a-f0-9]{64}[.]jpg$", options: .regularExpression) != nil,
              let source = CGImageSourceCreateWithURL(input.appendingPathComponent(name) as CFURL, nil),
              let image = CGImageSourceCreateImageAtIndex(source, 0, nil),
              let canvas = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0,
                                     space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)
        else { throw CocoaError(.fileReadCorruptFile) }
        let scale = min(Double(width) / Double(image.width), Double(height) / Double(image.height))
        let frameWidth = (Double(image.width) * scale).rounded()
        let frameHeight = (Double(image.height) * scale).rounded()
        canvas.setFillColor(color)
        canvas.fill(CGRect(x: 0, y: 0, width: width, height: height))
        canvas.interpolationQuality = .high
        canvas.draw(image, in: CGRect(x: ((Double(width) - frameWidth)/2).rounded(), y: ((Double(height) - frameHeight)/2).rounded(), width: frameWidth, height: frameHeight))
        let pending = destination.appendingPathExtension("partial")
        guard let rendered = canvas.makeImage(),
              let target = CGImageDestinationCreateWithURL(pending as CFURL, UTType.jpeg.identifier as CFString, 1, nil)
        else { throw CocoaError(.fileWriteUnknown) }
        CGImageDestinationAddImage(target, rendered, [kCGImageDestinationLossyCompressionQuality: 0.86] as CFDictionary)
        guard CGImageDestinationFinalize(target) else { throw CocoaError(.fileWriteUnknown) }
        try FileManager.default.setAttributes([.posixPermissions: 0o600], ofItemAtPath: pending.path)
        try FileManager.default.moveItem(at: pending, to: destination)
    }
}
print("Prepared \(names.count) images for the Frame.")
