// Descrição de uma linha de cada família, tirada do arquivo de documentação dela. A query dá a este
// import um módulo próprio: só a descrição entra aqui; o arquivo inteiro (exemplos, cerca de 1 MB ao
// todo) fica no pedaço que ComponentDocumentation baixa quando abre.
// Este módulo não entra na primeira carga da home: o catálogo o importa direto, e a paleta e a
// navegação de componentes o baixam com o índice de busca (familySearch.ts).
export const familyDescriptions = import.meta.glob<string>("../PlaygroundPage/documentation/*.json", { eager: true, import: "description", query: "?description" });
// As chaves de import.meta.glob ficam sem a query: com "?description" no fim, a procura voltava vazia.
export const describeFamily = (id: string) => familyDescriptions[`../PlaygroundPage/documentation/${id}.json`] ?? "";
