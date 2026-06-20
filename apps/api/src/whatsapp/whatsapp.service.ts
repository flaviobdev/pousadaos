import { HttpStatus, Injectable } from "@nestjs/common";
import {
  EvolutionApiError,
  EvolutionClient,
  EvolutionInstance,
  phoneNumberFromJid,
  type ConnectInstanceResponse,
  type InstanceStatusResponse,
} from "@solufy/evolution-sdk";
import { PrismaService } from "../prisma/prisma.service";
import { AppException } from "../common/exceptions/app.exception";
import { formatarTelefone } from "../common/format-telefone";

function paraNumeroNacional(numero: string): string {
  const digitos = numero.replace(/\D/g, "");
  return digitos.startsWith("55") && digitos.length > 11 ? digitos.slice(2) : digitos;
}

@Injectable()
export class WhatsappService {
  private readonly client: EvolutionClient;
  private readonly instances = new Map<string, EvolutionInstance>();

  constructor(private readonly prisma: PrismaService) {
    this.client = new EvolutionClient({
      serverUrl: process.env.EVOLUTION_API_URL ?? "http://localhost:8080",
      token: process.env.EVOLUTION_API_KEY ?? "",
    });
  }

  private getInstance(pousadaId: string): EvolutionInstance {
    let instance = this.instances.get(pousadaId);
    if (!instance) {
      instance = new EvolutionInstance(pousadaId, {
        serverUrl: process.env.EVOLUTION_API_URL ?? "http://localhost:8080",
        token: process.env.EVOLUTION_API_KEY ?? "",
      });
      this.instances.set(pousadaId, instance);
    }
    return instance;
  }

  private async garantirInstanciaCriada(pousadaId: string): Promise<void> {
    try {
      await this.client.instances.findByName(pousadaId);
    } catch (error) {
      if (error instanceof EvolutionApiError) {
        await this.client.instances.create({ name: pousadaId, integration: "baileys" });
        return;
      }
      throw error;
    }
  }

  async status(pousadaId: string): Promise<InstanceStatusResponse> {
    try {
      const status = await this.client.instances.status(pousadaId);
      if (status === "open") {
        await this.sincronizarNumeroConectado(pousadaId);
      }
      return status;
    } catch (error) {
      if (error instanceof EvolutionApiError) {
        return "close";
      }
      throw error;
    }
  }

  private async sincronizarNumeroConectado(pousadaId: string): Promise<void> {
    try {
      const instancia = await this.client.instances.findByName(pousadaId);
      const jid = instancia.profile?.jid ?? instancia.number;
      if (!jid) return;

      const numeroE164 = jid.includes("@") ? phoneNumberFromJid(jid) : jid;
      const numeroFormatado = formatarTelefone(paraNumeroNacional(numeroE164));
      const pousada = await this.prisma.pousada.findUnique({ where: { id: pousadaId } });
      if (pousada?.whatsappNumero === numeroFormatado) return;

      await this.prisma.pousada.update({
        where: { id: pousadaId },
        data: { whatsappNumero: numeroFormatado },
      });
    } catch {
      // não bloqueia a consulta de status por uma falha ao sincronizar o número
    }
  }

  async conectar(pousadaId: string): Promise<ConnectInstanceResponse> {
    await this.garantirInstanciaCriada(pousadaId);
    return this.client.instances.connect(pousadaId);
  }

  async desconectar(pousadaId: string): Promise<void> {
    await this.client.instances.logout(pousadaId);
  }

  async enviarTexto(pousadaId: string, numero: string, texto: string) {
    try {
      const removerFormatacao = numero.replace(/\D/g, "");
      if (removerFormatacao.length < 10 || removerFormatacao.length > 11) {
        throw new AppException("Número de telefone inválido", HttpStatus.BAD_REQUEST);
      }
      return await this.getInstance(pousadaId).messages.sendText({ number: "+55" + removerFormatacao, text: texto });
    } catch (error) {
      if (error instanceof EvolutionApiError) {
        throw new AppException(error.message, HttpStatus.BAD_GATEWAY);
      }
      throw error;
    }
  }
}
