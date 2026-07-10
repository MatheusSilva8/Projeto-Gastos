import axios from "axios";

/**
 * Instância central do axios usada por todos os módulos de API.
 * A URL base aponta para a API .NET rodando localmente (porta definida
 * em backend/GastosResidenciais.Api/Properties/launchSettings.json).
 *
 * Se você mudar a porta da API, atualize aqui também.
 */
export const apiClient = axios.create({
  baseURL: "http://localhost:5199/api"
});

/**
 * Extrai uma mensagem de erro legível a partir de uma resposta de erro do axios.
 * A API retorna erros no formato { mensagem: string } ou no formato padrão
 * de ModelState do ASP.NET Core ({ errors: { campo: [mensagens] } }).
 */
export function extrairMensagemDeErro(erro: unknown): string {
  if (axios.isAxiosError(erro)) {
    const data = erro.response?.data;

    if (data?.mensagem) return data.mensagem as string;

    if (data?.errors) {
      const mensagens = Object.values(data.errors as Record<string, string[]>).flat();
      if (mensagens.length > 0) return mensagens.join(" ");
    }

    if (erro.message === "Network Error") {
      return "Não foi possível conectar à API. Verifique se o backend está rodando em http://localhost:5199.";
    }
  }

  return "Ocorreu um erro inesperado. Tente novamente.";
}
