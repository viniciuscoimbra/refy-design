import { Catalog, MessageProcessor } from "@a2ui/web_core";
import type { MessageProcessorOptions } from "@a2ui/web_core";
import {
  BASIC_FUNCTIONS,
  ButtonApi,
  CardApi,
  CheckBoxApi,
  ChoicePickerApi,
  ColumnApi,
  DividerApi,
  ImageApi,
  ListApi,
  RowApi,
  SliderApi,
  TextApi,
  TextFieldApi,
} from "@a2ui/web_core/catalogs/basic/v1";
import { REFY_CATALOG_ID, REFY_VALIDATION } from "./ids.js";
import { createCuratedApis } from "./curated.js";

/**
 * O catálogo do Refy sem React e sem DOM: id, as peças e a validação.
 * Serve para o servidor do app conferir a resposta do agente antes de ela chegar ao navegador,
 * com as mesmas regras do renderizador. Importar `@refy-design/a2ui` no servidor puxa o
 * renderizador (Lit) e quebra com `HTMLElement is not defined`.
 */
export { REFY_CATALOG_ID, REFY_VALIDATION };
export { REFY_CURATED_LEFT_OUT } from "./curated.js";

/** As peças das famílias da curadoria (lotes 1 a 4 e 6), com os tipos comuns do básico v1. */
export const REFY_CURATED_APIS = Object.values(
  createCuratedApis({ ButtonApi, CheckBoxApi, ChoicePickerApi, RowApi, SliderApi, TextFieldApi }),
);

/** As peças do catálogo, na ordem do renderizador. */
export const REFY_COMPONENT_APIS = [
  TextApi,
  ImageApi,
  RowApi,
  ColumnApi,
  ListApi,
  CardApi,
  DividerApi,
  ButtonApi,
  TextFieldApi,
  CheckBoxApi,
  ChoicePickerApi,
  SliderApi,
  ...REFY_CURATED_APIS,
];

/** Definição do catálogo sem implementação visual, para validar mensagens fora do navegador. */
export const refyCatalogDefinition = new Catalog(REFY_CATALOG_ID, "1.0", [...REFY_COMPONENT_APIS], BASIC_FUNCTIONS);

type ActionHandler = ConstructorParameters<typeof MessageProcessor>[1];

/**
 * Processador que só valida e guarda estado, com as regras do renderizador do Refy. Peça fora
 * do catálogo (ex.: `AudioPlayer`) ou tema vindo do agente é recusado com `A2uiValidationError`.
 */
export function createRefyValidator(onAction?: ActionHandler, options: MessageProcessorOptions = {}) {
  return new MessageProcessor([refyCatalogDefinition], onAction, { validationConfig: REFY_VALIDATION, ...options });
}
