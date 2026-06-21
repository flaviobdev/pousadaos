import { Injectable, Logger } from "@nestjs/common";
import { v2 as cloudinary, type UploadApiResponse } from "cloudinary";

export interface ArquivoEnviado {
  url: string;
  publicId: string;
}


@Injectable()
export class CloudinaryService {
  private readonly logger = new Logger(CloudinaryService.name);

  constructor() {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
    });
  }

  async uploadFile(buffer: Buffer, folder: string): Promise<ArquivoEnviado> {
    const resultado = await new Promise<UploadApiResponse>((resolve, reject) => {

      const stream = cloudinary.uploader.upload_stream(
        { folder, resource_type: "image" },
        (erro, resposta) => {
          if (erro || !resposta) {
            reject(erro ?? new Error("Upload para o Cloudinary falhou sem detalhes"));
            return;
          }
          resolve(resposta);
        },
      );
      stream.end(buffer);
    });

    return { url: resultado.secure_url, publicId: resultado.public_id };
  }

  async deleteFile(publicId: string): Promise<void> {
    try {
      await cloudinary.uploader.destroy(publicId, { resource_type: "image" });
    } catch (erro) {
      this.logger.warn(`Não foi possível remover o arquivo ${publicId} do Cloudinary: ${String(erro)}`);
    }
  }
}
