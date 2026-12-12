import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers

/// JPEG в виде `data:image/jpeg;base64,…`: так фото лежат на сервере (`scaleImg` в app.js).
public struct PhotoData: Equatable, Sendable {
    public let url: String
    public let width: Int
    public let height: Int

    static let prefix = "data:image/jpeg;base64,"

    /// Полное фото до 1280 точек и 600 000 знаков, уменьшенное до 240 точек.
    public static func prepare(_ bytes: Data) -> (full: PhotoData, thumbnail: PhotoData)? {
        guard let source = CGImageSourceCreateWithData(bytes as CFData, nil),
              let full = make(source, side: 1280, quality: 0.8, limit: 600_000),
              let small = make(source, side: 240, quality: 0.7, limit: nil) else { return nil }
        return (full, small)
    }

    private static func make(_ source: CGImageSource, side: Int, quality: Double, limit: Int?) -> PhotoData? {
        let options: [CFString: Any] = [
            kCGImageSourceCreateThumbnailFromImageAlways: true,
            kCGImageSourceCreateThumbnailWithTransform: true,   // повернуть, как снято
            kCGImageSourceThumbnailMaxPixelSize: side,
        ]
        guard let scaled = CGImageSourceCreateThumbnailAtIndex(source, 0, options as CFDictionary),
              let image = onWhite(scaled) else { return nil }
        var q = quality
        guard var data = jpeg(image, q) else { return nil }
        while let limit, prefix.count + data.count > limit, q > 0.35 {
            q -= 0.1
            guard let next = jpeg(image, q) else { break }
            data = next
        }
        return PhotoData(url: prefix + data, width: image.width, height: image.height)
    }

    /// Сторона фото профиля и сколько знаков оно может занимать (строка клиента на сервере до 20 КБ).
    static let avatarSide = 176, avatarLimit = 13_000

    /// Уменьшить снимок, чтобы кадрировать его на экране.
    public static func preview(_ bytes: Data) -> CGImage? {
        guard let source = CGImageSourceCreateWithData(bytes as CFData, nil),
              let photo = make(source, side: 1200, quality: 0.9, limit: nil) else { return nil }
        return image(photo.url)
    }

    /// Квадрат из фото: `zoom` от 1 (вписан по короткой стороне), сдвиг в долях стороны квадрата (`cropDone` в app.js).
    public static func avatar(_ image: CGImage, zoom: Double = 1, dx: Double = 0, dy: Double = 0) -> String? {
        let side = Double(avatarSide), k = side / Double(min(image.width, image.height)) * max(zoom, 1)
        let w = Double(image.width) * k, h = Double(image.height) * k
        guard let space = CGColorSpace(name: CGColorSpace.sRGB),
              let c = CGContext(data: nil, width: avatarSide, height: avatarSide, bitsPerComponent: 8, bytesPerRow: 0,
                                space: space, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else { return nil }
        c.setFillColor(red: 1, green: 1, blue: 1, alpha: 1)
        c.fill(CGRect(x: 0, y: 0, width: side, height: side))
        c.interpolationQuality = .high
        // Ось Y у картинки идёт вверх, а на экране вниз.
        c.draw(image, in: CGRect(x: (side - w) / 2 + dx * side, y: (side - h) / 2 - dy * side, width: w, height: h))
        guard let square = c.makeImage() else { return nil }
        var q = 0.85
        var data = jpeg(square, q)
        while let d = data, prefix.count + d.count > avatarLimit, q > 0.2 {
            q -= 0.1
            data = jpeg(square, q)
        }
        return data.map { prefix + $0 }
    }

    /// Прозрачный фон становится белым, метаданные (место съёмки) остаются в исходном файле.
    private static func onWhite(_ image: CGImage) -> CGImage? {
        guard let space = CGColorSpace(name: CGColorSpace.sRGB),
              let c = CGContext(data: nil, width: image.width, height: image.height, bitsPerComponent: 8, bytesPerRow: 0,
                                space: space, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue) else { return nil }
        let r = CGRect(x: 0, y: 0, width: image.width, height: image.height)
        c.setFillColor(red: 1, green: 1, blue: 1, alpha: 1)
        c.fill(r)
        c.draw(image, in: r)
        return c.makeImage()
    }

    private static func jpeg(_ image: CGImage, _ quality: Double) -> String? {
        let out = NSMutableData()
        guard let d = CGImageDestinationCreateWithData(out, UTType.jpeg.identifier as CFString, 1, nil) else { return nil }
        CGImageDestinationAddImage(d, image, [kCGImageDestinationLossyCompressionQuality: quality] as CFDictionary)
        return CGImageDestinationFinalize(d) ? (out as Data).base64EncodedString() : nil
    }

    /// Картинка из `data:image/…;base64,…`.
    public static func image(_ url: String) -> CGImage? {
        guard url.hasPrefix("data:image/"), let comma = url.firstIndex(of: ","),
              let data = Data(base64Encoded: String(url[url.index(after: comma)...])),
              let source = CGImageSourceCreateWithData(data as CFData, nil) else { return nil }
        return CGImageSourceCreateImageAtIndex(source, 0, nil)
    }
}
