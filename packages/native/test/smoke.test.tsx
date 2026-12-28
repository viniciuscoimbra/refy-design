import { act, create } from "react-test-renderer";
import { Text, TextInput } from "react-native";
import { Badge, RefyProvider } from "../src";
import refySite from "../../../src/themes/refy-site.json";

// O preset do react-native já troca AccessibilityInfo.announceForAccessibility por um jest.fn():
// jest.spyOn devolve esse mesmo mock, com as chamadas dos testes anteriores. Cada teste começa limpo,
// e relógio falso de um teste que falhou no meio não vaza para o próximo.
afterEach(() => {
  jest.clearAllMocks();
  jest.useRealTimers();
});

test("Badge renderiza com tema de produto", () => {
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider theme={refySite as never} mode="dark"><Badge tone="success" dot>Sincronizado</Badge></RefyProvider>); });
  expect(tree.root.findByType(Text).props.children).toBe("Sincronizado");
});

test("Switch, Checkbox e RadioGroup mudam de estado no toque e anunciam o estado", () => {
  const { Switch, Checkbox, RadioGroup } = require("../src");
  const changes: unknown[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(<RefyProvider>
      <Switch accessibilityLabel="Avisos" onCheckedChange={(v: boolean) => changes.push(["switch", v])} />
      <Checkbox label="Ofertas" defaultChecked onCheckedChange={(v: boolean) => changes.push(["check", v])} />
      <RadioGroup label="Entrega" defaultValue="pac" onChange={(v: string) => changes.push(["radio", v])} options={[{ value: "pac", label: "PAC" }, { value: "sedex", label: "Sedex" }]} />
    </RefyProvider>);
  });
  const controls = () => tree.root.findAll((n) => typeof n.type === "string" && ["switch", "checkbox", "radio"].includes(n.props.accessibilityRole));
  const states = () => controls().map((p) => p.props.accessibilityState);
  expect(states().map((s) => s.checked)).toEqual([false, true, true, false]);
  for (const i of [0, 1, 3]) act(() => { controls()[i].props.onClick({}); });
  expect(changes).toEqual([["switch", true], ["check", false], ["radio", "sedex"]]);
  expect(states().map((s) => s.checked)).toEqual([true, false, false, true]);
});

test("campos de formulário recebem onValueChange com o mesmo nome da web, e o nome antigo segue aceito", () => {
  const { Switch, Checkbox, Input, Textarea, PhoneInput, Select } = require("../src");
  const got: unknown[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(<RefyProvider>
      <Switch accessibilityLabel="Avisos" onValueChange={(v: boolean) => got.push(["switch", v])} />
      <Checkbox label="Ofertas" onValueChange={(v: boolean) => got.push(["check", v])} />
      <Input label="Nome" onValueChange={(v: string) => got.push(["input", v])} />
      <Textarea label="Nota" onValueChange={(v: string) => got.push(["textarea", v])} />
      <PhoneInput label="Telefone" onValueChange={(v: string) => got.push(["phone", v])} />
      <Select label="Plano" options={[{ value: "pro", label: "Pro" }]} value="pro" />
    </RefyProvider>);
  });
  const controls = tree.root.findAll((n) => typeof n.type === "string" && ["switch", "checkbox"].includes(n.props.accessibilityRole));
  act(() => { controls[0].props.onClick({}); controls[1].props.onClick({}); });
  const inputs = tree.root.findAllByType(TextInput);
  act(() => {
    inputs[0].props.onChangeText("Ana");
    inputs[1].props.onChangeText("Oi");
    inputs[2].props.onChangeText("31999998888");
  });
  expect(got).toEqual([["switch", true], ["check", true], ["input", "Ana"], ["textarea", "Oi"], ["phone", "(31) 99999-8888"]]);
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "Pro")).toBe(true);
});

// Revisão de 25/12: com os dois nomes, só o antigo roda. Quem estende as props com um onValueChange
// próprio e repassa tudo ao campo, tratando o valor no onChangeText, continua recebendo o valor tratado.
test("com o nome novo e o antigo, só o antigo roda, uma vez", () => {
  const { Switch, Checkbox, Input, Textarea, PhoneInput } = require("../src");
  const calls: unknown[] = [];
  const once = (v: unknown) => calls.push(v);
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(<RefyProvider>
      <Switch accessibilityLabel="Avisos" onValueChange={once} onCheckedChange={once} />
      <Checkbox label="Ofertas" onValueChange={() => calls.push("novo")} onCheckedChange={(v: boolean) => calls.push(["antigo", v])} />
      <Input label="Nome" onValueChange={(v: string) => calls.push(["cru", v])} onChangeText={(v: string) => calls.push(["tratado", v.trim()])} />
      <Textarea label="Nota" onValueChange={once} onChangeText={once} />
      <PhoneInput label="Telefone" onValueChange={() => calls.push("novo")} onChangeText={(v: string) => calls.push(["antigo", v])} />
    </RefyProvider>);
  });
  const controls = tree.root.findAll((n) => typeof n.type === "string" && ["switch", "checkbox"].includes(n.props.accessibilityRole));
  act(() => { controls[0].props.onClick({}); controls[1].props.onClick({}); });
  const inputs = tree.root.findAllByType(TextInput);
  act(() => { inputs[0].props.onChangeText(" Ana "); inputs[1].props.onChangeText("Oi"); inputs[2].props.onChangeText("31999998888"); });
  expect(calls).toEqual([true, ["antigo", true], ["tratado", "Ana"], "Oi", ["antigo", "(31) 99999-8888"]]);
});

test("Divider é separador e o rótulo aparece só na horizontal", () => {
  const { Divider } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Divider label="ou" /><Divider orientation="vertical" label="ou" /></RefyProvider>); });
  const separators = tree.root.findAll((n) => n.props.role === "separator" && typeof n.type === "string");
  expect(separators).toHaveLength(2);
  expect(tree.root.findAllByType(Text).map((n) => n.props.children)).toEqual(["ou"]);
});

test("Slider e Range andam um passo pelo leitor de tela e o mínimo não passa do máximo", async () => {
  const { Slider, Range } = require("../src");
  const got: unknown[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(<RefyProvider>
      <Slider label="Volume" defaultValue={10} step={5} onChange={(v: number) => got.push(["slider", v])} />
      <Range label="Preço" defaultValue={[40, 50]} step={10} onChange={(v: number[]) => got.push(["range", v])} />
    </RefyProvider>);
  });
  await act(async () => {}); // a consulta de movimento reduzido responde depois da montagem
  const adjustables = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "adjustable");
  expect(adjustables().map((n) => n.props.accessibilityLabel)).toEqual(["Volume", "Preço — mínimo", "Preço — máximo"]);
  act(() => adjustables()[0].props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }));
  act(() => adjustables()[1].props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }));
  act(() => adjustables()[1].props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }));
  expect(got).toEqual([["slider", 15], ["range", [50, 50]]]);
  expect(adjustables()[0].props.accessibilityValue).toMatchObject({ now: 15, text: "15" });
});

test("Pagination segue a sequência da web e desliga as setas nos limites", () => {
  const { Pagination, paginationPages } = require("../src");
  expect(paginationPages(1, 5, 1)).toEqual([1, 2, 3, 4, 5]);
  expect(paginationPages(6, 20, 1)).toEqual([1, "…", 5, 6, 7, "…", 20]);
  expect(paginationPages(2, 20, 1)).toEqual([1, 2, 3, "…", 20]);
  const pages: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Pagination page={1} pageCount={3} onPageChange={(p: number) => pages.push(p)} /></RefyProvider>); });
  const buttons = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  expect(buttons.map((b) => [b.props.accessibilityLabel, b.props.accessibilityState.disabled])).toEqual([["Página anterior", true], ["Página 1", false], ["Página 2", false], ["Página 3", false], ["Próxima página", false]]);
  act(() => buttons[4].props.onClick({}));
  expect(pages).toEqual([2]);
});

test("Otp distribui o código colado e avisa quando completa", () => {
  const { Otp } = require("../src");
  const { TextInput } = require("react-native");
  const done: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Otp length={4} onComplete={(c: string) => done.push(c)} /></RefyProvider>); });
  act(() => tree.root.findAllByType(TextInput)[0].props.onChangeText("12a34"));
  expect(done).toEqual(["1234"]);
  expect(tree.root.findAllByType(TextInput).map((i) => i.props.value)).toEqual(["1", "2", "3", "4"]);
});

test("ToggleGroup liga e desliga cada opção sem mexer nas outras", () => {
  const { ToggleGroup } = require("../src");
  const got: string[][] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><ToggleGroup defaultValue={["a"]} onChange={(v: string[]) => got.push(v)} options={[{ value: "a", label: "A" }, { value: "b", label: "B" }]} /></RefyProvider>); });
  const toggles = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "togglebutton");
  act(() => toggles()[1].props.onClick({}));
  act(() => toggles()[0].props.onClick({}));
  expect(got).toEqual([["a", "b"], ["b"]]);
  expect(toggles().map((n) => n.props.accessibilityState.selected)).toEqual([false, true]);
});

test("Accordion single fecha o anterior; multiple mantém os dois abertos", async () => {
  const { Accordion } = require("../src");
  const items = [{ id: "a", title: "A", content: "conteúdo A" }, { id: "b", title: "B", content: "conteúdo B" }];
  for (const [type, expected] of [["single", ["b"]], ["multiple", ["a", "b"]]] as const) {
    const got: string[][] = [];
    let tree!: ReturnType<typeof create>;
    act(() => { tree = create(<RefyProvider><Accordion type={type} defaultValue={["a"]} items={items} onChange={(v: string[]) => got.push(v)} /></RefyProvider>); });
    await act(async () => {});
    const triggers = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
    act(() => triggers()[1].props.onClick({}));
    expect(got.pop()).toEqual(expected);
    expect(triggers().map((n) => n.props.accessibilityState.expanded)).toEqual([type === "multiple", true]);
    const texts = tree.root.findAllByType(Text).map((n) => n.props.children);
    expect(texts.includes("conteúdo A")).toBe(type === "multiple");
  }
});

test("ButtonGroup deixa só a opção ativa como primária e avisa o índice", () => {
  const { ButtonGroup, Button } = require("../src");
  const got: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><ButtonGroup label="Ordem" onActiveIndexChange={(i: number) => got.push(i)}><Button>A</Button><Button>B</Button></ButtonGroup></RefyProvider>); });
  const buttons = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  act(() => buttons()[1].props.onClick({}));
  expect(got).toEqual([1]);
  expect(buttons().map((b) => b.props.accessibilityState.selected)).toEqual([false, true]);
});

test("AvatarGroup mostra no máximo max e resume o resto no +N", () => {
  const { AvatarGroup, initialsOf } = require("../src");
  expect(initialsOf("ana maria souza")).toBe("AS");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><AvatarGroup max={2} items={[{ name: "Ana Souza" }, { name: "Leo Lima" }, { name: "Lia Melo" }, { name: "Rui Costa" }]} /></RefyProvider>); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && (n.props.accessible === true || n.props.role === "group") && typeof n.props.accessibilityLabel === "string").map((n) => n.props.accessibilityLabel))
    .toEqual(["4 pessoas", "Ana Souza", "Leo Lima", "Mais 2 pessoas: Lia Melo, Rui Costa"]);
});

test("Callout dispensado sai e avisa depois da transição", async () => {
  const { Callout } = require("../src");
  const done: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Callout title="Aviso" dismissible onDismiss={() => done.push("x")} /></RefyProvider>); });
  await act(async () => {});
  jest.useFakeTimers();
  const close = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Dispensar aviso");
  act(() => close.props.onClick({}));
  act(() => { jest.runAllTimers(); });
  expect(done).toEqual(["x"]);
  expect(tree.toJSON()).toBeNull();
  jest.useRealTimers();
});

test("UsageMeter e ScoreGauge usam as mesmas faixas da web", () => {
  const { usageTone, scoreBand, UsageMeter } = require("../src");
  expect([usageTone(79), usageTone(80), usageTone(100), usageTone(50, 40, 60)]).toEqual(["primary", "warn", "critical", "warn"]);
  expect([scoreBand(70), scoreBand(69), scoreBand(39)]).toEqual(["ok", "warn", "critical"]);
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><UsageMeter label="Fotos" used={1050} limit={1000} unit="arquivos" /></RefyProvider>); });
  const bar = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "progressbar");
  expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 100, text: "1.050 de 1.000 arquivos" });
});

test("NavCard desligado não responde ao toque", () => {
  const { NavCard } = require("../src");
  const presses: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><NavCard title="A" onPress={() => presses.push(1)} /><NavCard disabled title="B" onPress={() => presses.push(2)} /></RefyProvider>); });
  const cards = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  act(() => { cards.forEach((c) => c.props.onClick?.({})); });
  expect(presses).toEqual([1]);
  expect(cards.map((c) => c.props.accessibilityState.disabled)).toEqual([false, true]);
});

test("Menu escolhe, chama os dois callbacks, fecha e ignora item desligado", async () => {
  const { Menu, Button } = require("../src");
  const calls: unknown[] = [];
  let open = true;
  let tree!: ReturnType<typeof create>;
  const render = () => <RefyProvider><Menu open={open} onOpenChange={(v: boolean) => { open = v; calls.push(["open", v]); }} onSelect={(id: string) => calls.push(["select", id])} entries={[{ type: "label", label: "Arquivo" }, { id: "a", label: "Editar", onSelect: () => calls.push(["item", "a"]) }, { type: "separator" }, { id: "b", label: "Vender", disabled: true }]}><Button>Ações</Button></Menu></RefyProvider>;
  act(() => { tree = create(render()); });
  await act(async () => {});
  const items = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "menuitem");
  expect(items().map((n) => n.props.accessibilityLabel)).toEqual(["Editar", "Vender"]);
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "separator")).toHaveLength(1);
  act(() => { items()[1].props.onClick?.({}); });
  expect(calls).toEqual([]);
  act(() => { items()[0].props.onClick({}); });
  expect(calls).toEqual([["item", "a"], ["select", "a"], ["open", false]]);
  act(() => tree.unmount());
});

test("SplitButton troca a ação principal pela opção escolhida", async () => {
  const { SplitButton } = require("../src");
  const runs: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><SplitButton label="Exportar" onClick={() => runs.push("click")} options={[{ id: "csv", label: "CSV", onSelect: () => runs.push("csv") }, { id: "pdf", label: "PDF", onSelect: () => runs.push("pdf") }]} /></RefyProvider>); });
  await act(async () => {});
  const buttons = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  expect(buttons().map((b) => b.props.accessibilityLabel)).toEqual(["Exportar CSV", "Mais opções"]);
  act(() => { buttons()[1].props.onClick({}); });
  await act(async () => {});
  expect(buttons()[1].props.accessibilityState.expanded).toBe(true);
  const pdf = tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "menuitem")[1];
  act(() => { pdf.props.onClick({}); });
  await act(async () => {});
  expect(buttons()[0].props.accessibilityLabel).toBe("Exportar PDF");
  act(() => { buttons()[0].props.onClick({}); });
  expect(runs).toEqual(["pdf", "pdf", "click"]);
  act(() => tree.unmount());
});

test("Tooltip abre no toque longo e põe o texto no hint do gatilho", async () => {
  const { Tooltip, Button } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Tooltip label="Copiar link" description="Vale por 7 dias"><Button>Compartilhar</Button></Tooltip></RefyProvider>); });
  await act(async () => {});
  const trigger = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  expect(trigger.props.accessibilityHint).toBe("Copiar link. Vale por 7 dias");
  expect(tree.root.findAll((n) => n.props.children === "Copiar link")).toHaveLength(0);
  act(() => { tree.root.findByType(Button).props.onLongPress({}); });
  await act(async () => {});
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.children === "Copiar link").length).toBeGreaterThan(0);
  act(() => tree.unmount());
});

test("Snackbar anuncia como status e a ação responde", () => {
  const { Snackbar } = require("../src");
  const undo: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Snackbar action={{ label: "Desfazer", onClick: () => undo.push(1) }}>Arquivo movido</Snackbar></RefyProvider>); });
  const root = tree.root.find((n) => typeof n.type === "string" && n.props.role === "status");
  expect(root.props.accessibilityLiveRegion).toBe("polite");
  act(() => { tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button").props.onClick({}); });
  expect(undo).toEqual([1]);
});

test("FabMenu troca o nome do gatilho e fecha ao escolher", async () => {
  const { FabMenu } = require("../src");
  const picked: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><FabMenu onSelect={(id: string) => picked.push(id)} actions={[{ id: "add", label: "Adicionar arquivo" }, { id: "scan", label: "Ler código" }]} /></RefyProvider>); });
  await act(async () => {});
  const fab = () => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  expect(fab().props.accessibilityLabel).toBe("Abrir ações");
  act(() => { fab().props.onClick({}); });
  await act(async () => {});
  expect(fab().props.accessibilityLabel).toBe("Fechar ações");
  act(() => { tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "menuitem")[1].props.onClick({}); });
  await act(async () => {});
  expect(picked).toEqual(["scan"]);
  expect(fab().props.accessibilityLabel).toBe("Abrir ações");
  act(() => tree.unmount());
});

test("Calendar marca o dia, fecha o intervalo e respeita o mínimo", () => {
  const { Calendar, nextRange } = require("../src");
  const picks: unknown[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Calendar mode="range" defaultMonth={new Date(2026, 10, 1)} min={new Date(2026, 10, 5)} onChange={(v: unknown) => picks.push(v)} /></RefyProvider>); });
  const days = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && /2026/.test(n.props.accessibilityLabel ?? ""));
  expect(days()).toHaveLength(42);
  const day = (n: number) => days().find((d) => d.props.accessibilityLabel.includes(` ${n} de novembro`))!;
  expect(day(4).props.accessibilityState.disabled).toBe(true);
  act(() => { day(10).props.onClick({}); });
  act(() => { day(14).props.onClick({}); });
  expect(day(10).props.accessibilityState.selected).toBe(true);
  expect(day(14).props.accessibilityState.selected).toBe(true);
  expect(picks).toHaveLength(2);
  expect(nextRange({ start: new Date(2026, 0, 10), end: null }, new Date(2026, 0, 2))).toEqual({ start: new Date(2026, 0, 2), end: null });
});

test("PhoneInput formata o número brasileiro enquanto digita", () => {
  const { PhoneInput } = require("../src");
  const { TextInput } = require("react-native");
  const typed: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><PhoneInput label="Celular" value="31987654321" onChangeText={(v: string) => typed.push(v)} /></RefyProvider>); });
  const input = tree.root.findByType(TextInput);
  expect(input.props.value).toBe("(31) 98765-4321");
  act(() => { input.props.onChangeText("3198"); });
  expect(typed).toEqual(["(31) 98"]);
});

test("PostalCodeInput põe a máscara, busca e avisa a cidade", async () => {
  const { PostalCodeInput, Button } = require("../src");
  const found: unknown[] = [];
  const typed: string[] = [];
  let tree!: ReturnType<typeof create>;
  const lookup = async (cep: string) => (cep === "30130000" ? { postalCode: cep, street: "Av. Afonso Pena", neighborhood: "Centro", city: "Belo Horizonte", state: "MG" } : null);
  act(() => { tree = create(<RefyProvider><PostalCodeInput value="30130-000" onChangeText={(v: string) => typed.push(v)} lookup={lookup} onAddressFound={(a: unknown) => found.push(a)} /></RefyProvider>); });
  const { TextInput } = require("react-native");
  act(() => { tree.root.findByType(TextInput).props.onChangeText("301300001"); });
  expect(typed).toEqual(["30130-000"]);
  await act(async () => { tree.root.findByType(Button).props.onPress(); });
  expect(found).toHaveLength(1);
  expect(tree.root.find((n) => typeof n.type === "string" && n.props.role === "status").props.children).toBe("Endereço encontrado em Belo Horizonte, MG.");
});

test("Select com defaultValue guarda a escolha sem value, como na web", () => {
  const { Select } = require("../src");
  const chosen: string[] = [];
  let tree!: ReturnType<typeof create>;
  const options = [{ value: "a", label: "Avulso" }, { value: "p", label: "Pro" }];
  act(() => { tree = create(<RefyProvider><Select label="Plano" options={options} defaultValue="a" onValueChange={(v: string) => chosen.push(v)} /></RefyProvider>); });
  const combo = () => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "combobox");
  expect(combo().props.accessibilityValue.text).toBe("Avulso");
  act(() => { combo().props.onClick({}); });
  act(() => { tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "menuitem")[1].props.onClick({}); });
  expect(chosen).toEqual(["p"]);
  expect(combo().props.accessibilityValue.text).toBe("Pro");
  act(() => { tree.unmount(); });
});

test("Label compila e desenha sem filhos, como o <label> da web", () => {
  const { Label } = require("../src");
  let tree!: ReturnType<typeof create>;
  expect(() => act(() => { tree = create(<RefyProvider><Label nativeID="vazio" /></RefyProvider>); })).not.toThrow();
  act(() => { tree.unmount(); });
});

test("ChipGroup: single escolhe um como rádio, multiple alterna, como na web", () => {
  const { Chip, ChipGroup } = require("../src");
  const got: unknown[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><ChipGroup label="Quartos" defaultValue="1" onChange={(v: unknown) => got.push(v)}><Chip value="1">1+</Chip><Chip>2+</Chip></ChipGroup></RefyProvider>); });
  const chips = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "radio");
  expect(tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "radiogroup").props.accessibilityLabel).toBe("Quartos");
  expect(chips().map((c) => c.props.accessibilityState.checked)).toEqual([true, false]);
  act(() => { chips()[1].props.onClick({}); });
  expect(got).toEqual(["2+"]);
  expect(chips().map((c) => c.props.accessibilityState.checked)).toEqual([false, true]);
  act(() => { tree.update(<RefyProvider><ChipGroup label="Extras" mode="multiple" value={["a"]} onChange={(v: unknown) => got.push(v)}><Chip value="a">A</Chip><Chip value="b">B</Chip></ChipGroup></RefyProvider>); });
  const toggles = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "togglebutton");
  act(() => { toggles[1].props.onClick({}); });
  expect(got[1]).toEqual(["a", "b"]);
  act(() => { tree.unmount(); });
});

test("NavCard com eyebrow e direction back põe a seta à esquerda", () => {
  const { NavCard } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><NavCard title="Planos" eyebrow="Anterior" direction="back" /></RefyProvider>); });
  const texts = tree.root.findAllByType(Text).map((n) => n.props.children);
  expect(texts).toEqual(["Anterior", "Planos"]);
  const Svg = require("react-native-svg").default;
  const card = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  const kids = card.findAll((n) => n.type === Svg || n.type === Text);
  expect(kids[0].type).toBe(Svg);
  act(() => { tree.unmount(); });
});

test("StickyFooter fixed fica sobre o pé do pai; campos aceitam placeholder e maxLength da web", () => {
  const { StickyFooter, PasswordInput, NumberInput, TagsInput, TimePicker } = require("../src");
  let tree!: ReturnType<typeof create>;
  const flat = (style: unknown) => require("react-native").StyleSheet.flatten(style);
  act(() => { tree = create(<RefyProvider><StickyFooter position="fixed" testID="pe"><Text>Salvar</Text></StickyFooter></RefyProvider>); });
  expect(flat(tree.root.find((n) => typeof n.type === "string" && n.props.testID === "pe").props.style)).toMatchObject({ position: "absolute", bottom: 0 });
  act(() => { tree.update(<RefyProvider><StickyFooter testID="pe"><Text>Salvar</Text></StickyFooter></RefyProvider>); });
  expect(flat(tree.root.find((n) => typeof n.type === "string" && n.props.testID === "pe").props.style).position).toBeUndefined();
  act(() => { tree.update(<RefyProvider><PasswordInput label="Senha" placeholder="Sua senha" maxLength={32} /><NumberInput label="Qtd" placeholder="0" maxLength={4} /><TagsInput label="Tags" maxLength={20} /><TimePicker label="Hora" placeholder="09:00" maxLength={5} /></RefyProvider>); });
  const inputs = tree.root.findAllByType(TextInput).map((n) => [n.props.placeholder, n.props.maxLength]);
  expect(inputs).toEqual(expect.arrayContaining([["Sua senha", 32], ["0", 4], ["09:00", 5]]));
  expect(inputs.some(([, max]) => max === 20)).toBe(true);
  act(() => { tree.unmount(); });
});

test("Button appearance field segue a precedência da web: repouso do campo, fundo da variante no aperto, sucesso vence", () => {
  const { Button, GoogleButton } = require("../src");
  let tree!: ReturnType<typeof create>;
  const flat = (style: unknown) => require("react-native").StyleSheet.flatten(style);
  const box = (id: string) => flat(tree.root.find((n) => typeof n.type === "string" && n.props.testID === id).props.style);
  const label = (text: string) => flat(tree.root.findAll((n) => n.type === Text && n.props.children === text)[0].props.style);
  act(() => { tree = create(<RefyProvider><Button testID="campo" variant="primary" appearance="field">Buscar</Button><Button testID="normal" variant="primary">Normal</Button><Button testID="apertado" variant="primary" appearance="field" interactionState="pressed">Apertado</Button><Button testID="apertado-normal" variant="primary" interactionState="pressed">Apertado normal</Button><Button testID="ok" variant="primary" appearance="field" status="success">Ok</Button><Button testID="link" variant="link" appearance="field">Ver tudo</Button><Button testID="link-normal" variant="link">Ver mais</Button><GoogleButton testID="google" appearance="field" /></RefyProvider>); });
  expect(box("campo").justifyContent).toBe("flex-start");
  expect(box("normal").justifyContent).toBe("center");
  expect(box("campo").backgroundColor).not.toBe(box("normal").backgroundColor);
  expect(label("Buscar").color).not.toBe(label("Normal").color);
  expect(Number(label("Buscar").fontWeight)).toBeLessThan(Number(label("Normal").fontWeight));
  expect(box("apertado").backgroundColor).toBe(box("apertado-normal").backgroundColor);
  expect(label("Apertado").color).not.toBe(label("Apertado normal").color);
  expect(box("ok").backgroundColor).not.toBe(box("campo").backgroundColor);
  expect(label("Ver tudo").color).toBe(label("Ver mais").color);
  expect(box("google").justifyContent).toBe("flex-start");
  act(() => { tree.unmount(); });
});

test("HelpField passa a ajuda para o campo e o ícone tem nome", () => {
  const { HelpField, Input } = require("../src");
  const { TextInput } = require("react-native");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><HelpField label="Comissão" helpText="Parte que fica com quem indicou."><Input /></HelpField></RefyProvider>); });
  expect(tree.root.findByType(TextInput).props.accessibilityHint).toBe("Parte que fica com quem indicou.");
  expect(tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Ajuda: Comissão").props.accessibilityRole).toBe("button");
});

test("HelpField abre a ajuda no toque e o Saber mais chama o app", async () => {
  const { HelpField, Input } = require("../src");
  const more: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><HelpField label="Comissão" helpText="Parte que fica com quem indicou." onLearnMore={() => more.push(1)}><Input /></HelpField></RefyProvider>); });
  act(() => { tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Ajuda: Comissão").props.onClick({}); });
  await act(async () => {});
  const link = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "link");
  act(() => { link.props.onClick({}); });
  expect(more).toEqual([1]);
  act(() => tree.unmount());
});

test("Combobox filtra, separa por grupo e escolhe", () => {
  const { Combobox, comboboxSections } = require("../src");
  const { TextInput } = require("react-native");
  const picked: unknown[] = [];
  const options = [{ value: "a", label: "Ana", group: "Equipe" }, { value: "b", label: "Bruno", group: "Equipe" }, { value: "c", label: "Mariana", group: "Parceiros" }];
  expect(comboboxSections(options, "an").sections.map((s: { group: string; items: unknown[] }) => [s.group, s.items.length])).toEqual([["Equipe", 1], ["Parceiros", 1]]);
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Combobox label="Pessoa" options={options} onChange={(o: { value: string } | null) => picked.push(o?.value ?? null)} /></RefyProvider>); });
  act(() => { tree.root.findByType(TextInput).props.onChangeText("br"); });
  const rows = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "option");
  expect(rows().map((r) => r.props.accessibilityLabel)).toEqual(["Bruno"]);
  act(() => { rows()[0].props.onClick({}); });
  expect(picked).toEqual(["b"]);
  expect(tree.root.findByType(TextInput).props.value).toBe("Bruno");
  act(() => { tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Limpar").props.onClick({}); });
  expect(picked).toEqual(["b", null]);
});

test("Combobox controlado mostra o rótulo quando a escolha muda por fora", () => {
  const { Combobox } = require("../src");
  const { TextInput } = require("react-native");
  const options = [{ value: "a", label: "Casa" }, { value: "b", label: "Escritório" }];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Combobox label="Destino" options={options} value="a" /></RefyProvider>); });
  expect(tree.root.findByType(TextInput).props.value).toBe("Casa");
  act(() => { tree.update(<RefyProvider><Combobox label="Destino" options={options} value="b" /></RefyProvider>); });
  expect(tree.root.findByType(TextInput).props.value).toBe("Escritório");
  act(() => { tree.update(<RefyProvider><Combobox label="Destino" options={options} value={null} /></RefyProvider>); });
  expect(tree.root.findByType(TextInput).props.value).toBe("");
});

test("Multiselect marca e desmarca e o +N segue a conta da web", () => {
  const { Multiselect, visibleChipCount } = require("../src");
  expect(visibleChipCount([60, 60, 60], 4, 200, 30)).toBe(3);
  expect(visibleChipCount([60, 60, 60], 4, 180, 30)).toBe(2);
  expect(visibleChipCount([60, 60, 60], 4, 120, 30)).toBe(1);
  expect(visibleChipCount([60, 60, 60], 4, 400, 30, 1)).toBe(1);
  const changes: string[][] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Multiselect label="Áreas" defaultValue={["a"]} onChange={(v: string[]) => changes.push(v)} options={[{ value: "a", label: "Design" }, { value: "b", label: "Produto" }]} /></RefyProvider>); });
  act(() => { tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Abrir opções").props.onClick({}); });
  const rows = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "option");
  expect(rows().map((r) => r.props.accessibilityState.selected)).toEqual([true, false]);
  act(() => { rows()[1].props.onClick({}); });
  act(() => { tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Remover Design").props.onClick({}); });
  expect(changes).toEqual([["a", "b"], ["b"]]);
});

test("Carousel avança, para nas pontas e avisa o índice", async () => {
  const { Carousel } = require("../src");
  const { Text: T } = require("react-native");
  const seen: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Carousel onIndexChange={(i: number) => seen.push(i)} items={[{ id: "a", label: "A", content: <T>A</T> }, { id: "b", label: "B", content: <T>B</T> }]} /></RefyProvider>); });
  await act(async () => {});
  const btn = (name: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === name);
  expect(btn("Conteúdo anterior").props.accessibilityState.disabled).toBe(true);
  act(() => { btn("Próximo conteúdo").props.onClick({}); });
  expect(seen).toEqual([1]);
  expect(btn("Próximo conteúdo").props.accessibilityState.disabled).toBe(true);
  act(() => tree.unmount());
});

test("CodeBlock mascara o segredo, revela e copia o valor real", async () => {
  const { CodeBlock, maskSecret } = require("../src");
  const copied: string[] = [];
  expect(maskSecret("abc", 4)).toBe("•".repeat(16));
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><CodeBlock secret label="Chave" code="chave-de-exemplo-3456" copyToClipboard={(c: string) => { copied.push(c); }} /></RefyProvider>); });
  const texts = () => tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.children === "string").map((n) => n.props.children);
  expect(texts()).toContain("•".repeat(16) + "3456");
  act(() => { tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Revelar valor").props.onClick({}); });
  expect(texts()).toContain("chave-de-exemplo-3456");
  await act(async () => { tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Copiar código").props.onClick({}); });
  expect(copied).toEqual(["chave-de-exemplo-3456"]);
  expect(texts()).toContain("Copiado");
  act(() => tree.unmount());
});

test("CodeBlock sem área de transferência injetada não mostra o botão copiar", () => {
  const { CodeBlock } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><CodeBlock code="npm i" /></RefyProvider>); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Copiar código")).toHaveLength(0);
});

test("PlanCard atual trava o CTA e DangerZoneRow só pede confirmação", () => {
  const { PlanCard, DangerZone, DangerZoneRow } = require("../src");
  const asked: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><PlanCard current name="Grátis" price="R$ 0" /><DangerZone title="Perigo"><DangerZoneRow title="Excluir" actionLabel="Excluir" onConfirm={() => asked.push(1)} /></DangerZone></RefyProvider>); });
  const buttons = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  expect(buttons.map((b) => [b.props.accessibilityLabel, b.props.accessibilityState.disabled])).toEqual([["Plano atual", true], ["Excluir", false]]);
  act(() => { buttons[1].props.onClick({}); });
  expect(asked).toEqual([1]);
});

test("PlanCard mostra a descrição e põe o CTA no fim com ctaPosition bottom", () => {
  const { PlanCard, Button } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><PlanCard name="Equipe" description="Para times pequenos" price="R$ 49" features={["Até 10 pessoas"]} cta={<Button>Assinar</Button>} ctaPosition="bottom" /></RefyProvider>); });
  const texts = tree.root.findAllByType(Text).map((n) => n.props.children).flat().filter((c) => typeof c === "string");
  expect(texts.indexOf("Para times pequenos")).toBeGreaterThan(texts.indexOf("Equipe"));
  expect(texts.indexOf("Para times pequenos")).toBeLessThan(texts.indexOf("R$ 49"));
  // No fim: o botão vem depois dos recursos.
  expect(texts.indexOf("Assinar")).toBeGreaterThan(texts.indexOf("Até 10 pessoas"));
  act(() => { tree.update(<RefyProvider><PlanCard name="Equipe" price="R$ 49" features={["Até 10 pessoas"]} cta={<Button>Assinar</Button>} /></RefyProvider>); });
  const top = tree.root.findAllByType(Text).map((n) => n.props.children).flat().filter((c) => typeof c === "string");
  expect(top.indexOf("Assinar")).toBeLessThan(top.indexOf("Até 10 pessoas"));
});

test("BrandLogo com symbol desenha o símbolo e height fixa a altura", () => {
  const { BrandLogo } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><BrandLogo symbol height={36} /></RefyProvider>); });
  const root = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "image");
  const flat = (s: unknown): Record<string, unknown> => Array.isArray(s) ? Object.assign({}, ...s.map(flat)) : (s as Record<string, unknown>) ?? {};
  expect(flat(root.props.style).height).toBe(36);
  const word = tree.root.findAllByType(Text).find((n) => n.props.children === "refy")!;
  expect(flat(word.props.style).fontSize).toBeCloseTo(36 / 1.22);
  // Desenho fechado: a palavra não cresce com a fonte do sistema.
  expect(word.props.allowFontScaling).toBe(false);
  act(() => { tree.update(<RefyProvider><BrandLogo symbol markOnly /></RefyProvider>); });
  expect(tree.root.findAllByType(Text).filter((n) => n.props.children === "refy")).toHaveLength(0);
});

test("BrandLogo markOnly com height: o monograma tem a altura pedida", () => {
  const { BrandLogo } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><BrandLogo markOnly height={36} /></RefyProvider>); });
  const flat = (s: unknown): Record<string, unknown> => Array.isArray(s) ? Object.assign({}, ...s.map(flat)) : (s as Record<string, unknown>) ?? {};
  const r = tree.root.findAllByType(Text).find((n) => n.props.children === "r")!;
  const square = tree.root.findAll((n) => typeof n.type === "string" && flat(n.props.style).borderRadius !== undefined && flat(n.props.style).width !== undefined)[0];
  expect(flat(square.props.style).width).toBe(36);
  expect(flat(square.props.style).height).toBe(36);
  expect(flat(r.props.style).fontSize).toBeCloseTo(0.72 * (36 / 1.75));
  expect(r.props.allowFontScaling).toBe(false);
});

const hosts = (tree: ReturnType<typeof create>, pred: (p: Record<string, any>) => boolean) => tree.root.findAll((n) => typeof n.type === "string" && pred(n.props));

test("UserMenu abre a conta e devolve o item escolhido", async () => {
  const { UserMenu } = require("../src");
  const picked: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><UserMenu user={{ name: "Ana", email: "ana@x.com", initials: "AN" }} onSelect={(id: string) => picked.push(id)} /></RefyProvider>); });
  await act(async () => {});
  const trigger = hosts(tree, (p) => p.accessibilityLabel === "Conta de Ana")[0];
  act(() => { trigger.props.onClick({}); });
  await act(async () => {});
  const items = hosts(tree, (p) => p.role === "menuitem");
  expect(items.map((i) => i.props.accessibilityLabel)).toEqual(["Perfil", "Configurações", "Sair"]);
  act(() => { items[2].props.onClick({}); });
  expect(picked).toEqual(["logout"]);
  act(() => tree.unmount());
});

test("NotificationBell conta as não lidas, marca todas e fecha ao escolher", async () => {
  const { NotificationBell } = require("../src");
  const log: string[] = [];
  let tree!: ReturnType<typeof create>;
  const items = [{ id: "a", title: "A", unread: true }, { id: "b", title: "B", unread: true }, { id: "c", title: "C" }];
  act(() => { tree = create(<RefyProvider><NotificationBell items={items} onMarkAllRead={() => log.push("all")} onItemClick={(i: { id: string }) => log.push(i.id)} /></RefyProvider>); });
  await act(async () => {});
  const bell = hosts(tree, (p) => p.accessibilityLabel === "Notificações: 2 não lidas")[0];
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === 2)).toBe(true);
  act(() => { bell.props.onClick({}); });
  await act(async () => {});
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Marcar todas como lidas")[0].props.onClick({}); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "B, não lida")[0].props.onClick({}); });
  expect(log).toEqual(["all", "b"]);
  act(() => tree.unmount());
});

test("WorkspaceSwitcher busca a partir de 5 ambientes e troca o atual", async () => {
  const { WorkspaceSwitcher } = require("../src");
  const changed: string[] = [];
  const list = ["Alfa", "Beta", "Gama", "Delta", "Épsilon"].map((name, i) => ({ id: `w${i}`, name, initials: name.slice(0, 2) }));
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><WorkspaceSwitcher workspaces={list} onChange={(w: { id: string }) => changed.push(w.id)} /></RefyProvider>); });
  await act(async () => {});
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Ambiente atual: Alfa. Trocar ambiente")[0].props.onClick({}); });
  await act(async () => {});
  act(() => { tree.root.findAllByType(TextInput)[0].props.onChangeText("ta"); });
  const options = () => hosts(tree, (p) => p.role === "option");
  expect(options().map((o) => o.props.accessibilityLabel)).toEqual(["Beta", "Delta"]);
  act(() => { options()[1].props.onClick({}); });
  expect(changed).toEqual(["w3"]);
  expect(hosts(tree, (p) => p.accessibilityLabel === "Ambiente atual: Delta. Trocar ambiente")).toHaveLength(1);
  act(() => tree.unmount());
});

test("SettingsSubnav marca o ativo e avisa a navegação", () => {
  const { SettingsSubnav } = require("../src");
  const went: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><SettingsSubnav activeHref="/b" onNavigate={(i: { href: string }) => went.push(i.href)} items={[{ href: "/a", label: "A" }, { href: "/b", label: "B", description: "Bê" }]} /></RefyProvider>); });
  const links = hosts(tree, (p) => p.role === "link");
  expect(links.map((l) => [l.props.accessibilityLabel, l.props.accessibilityState.selected])).toEqual([["A", false], ["B, Bê", true]]);
  act(() => { links[0].props.onClick({}); });
  expect(went).toEqual(["/a"]);
});

test("PropertyActionGroup trava as outras ações enquanto uma processa", () => {
  const { PropertyActionGroup, propertyActionMessage, decisionLabels } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><PropertyActionGroup state="processing" activeAction="save" /></RefyProvider>); });
  const buttons = hosts(tree, (p) => p.accessibilityRole === "button");
  expect(buttons.map((b) => b.props.accessibilityState.disabled)).toEqual([true, true, true]);
  expect(buttons[1].props.accessibilityState.busy).toBe(true);
  expect(propertyActionMessage("processing", "save", decisionLabels)).toBe("Salvar: processando…");
  expect(propertyActionMessage("idle", undefined, decisionLabels)).toBe("Escolha o que deseja fazer com este item.");
});

test("DecisionActions traduz select para visit e volta, como na web", () => {
  const { DecisionActions, ContentCard, PropertyCard, MediaGallery, PropertyMedia } = require("../src");
  expect(ContentCard).toBe(PropertyCard);
  expect(MediaGallery).toBe(PropertyMedia);
  const seen: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><DecisionActions actions={["reject", "select"]} labels={{ select: "Curtir" }} onAction={(a: string) => seen.push(a)} /></RefyProvider>); });
  const buttons = hosts(tree, (p) => p.accessibilityRole === "button");
  expect(buttons).toHaveLength(2);
  act(() => { buttons[1].props.onClick({}); });
  expect(seen).toEqual(["select"]);
  expect(JSON.stringify(tree.toJSON())).toContain("Curtir");
});

test("PropertyMedia aceita a proporção no texto do CSS, como a web", () => {
  const { PropertyMedia } = require("../src");
  const ratio = (aspectRatio: number | string) => {
    let tree!: ReturnType<typeof create>;
    act(() => { tree = create(<RefyProvider><PropertyMedia items={[{ src: "https://x/1.jpg", alt: "Foto" }]} aspectRatio={aspectRatio} /></RefyProvider>); });
    return hosts(tree, (p) => [p.style].flat(Infinity).some((s: { aspectRatio?: number } | undefined) => s?.aspectRatio !== undefined))
      .map((h) => [h.props.style].flat(Infinity).find((s: { aspectRatio?: number } | undefined) => s?.aspectRatio !== undefined).aspectRatio)[0];
  };
  expect([" 16 / 9 ", "16/9", "1.5", ".5", "1 / .5", "+2", "1e1", 2, 0].map(ratio)).toEqual([16 / 9, 16 / 9, 1.5, 0.5, 2, 2, 10, 2, 0]);
  expect(["auto", "auto 16 / 9", "16\u00A0/9", "16/9/2", "-16/-9", "0x10/9", "0/9", "1.", "e1"].map(ratio)).toEqual(Array(9).fill(4 / 3));
});

test("PropertyMedia dá a volta nas fotos e mostra o erro com nova tentativa", () => {
  const { PropertyMedia, wrapIndex } = require("../src");
  expect([wrapIndex(-1, 3), wrapIndex(3, 3), wrapIndex(1, 3)]).toEqual([2, 0, 1]);
  const seen: number[] = [];
  let tree!: ReturnType<typeof create>;
  const items = [1, 2, 3].map((n) => ({ src: `https://x/${n}.jpg`, alt: `Foto ${n}` }));
  act(() => { tree = create(<RefyProvider><PropertyMedia items={items} onIndexChange={(i: number) => seen.push(i)} /></RefyProvider>); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Foto anterior")[0].props.onClick({}); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Mostrar foto 2 de 3")[0].props.onClick({}); });
  expect(seen).toEqual([2, 1]);
  const retried: number[] = [];
  act(() => { tree.update(<RefyProvider><PropertyMedia items={items} errorMessage="Falhou." onRetry={() => retried.push(1)} /></RefyProvider>); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Tentar novamente")[0].props.onClick({}); });
  expect(retried).toEqual([1]);
  expect(hosts(tree, (p) => p.accessibilityLabel === "Foto anterior")).toHaveLength(0);
});

test("FileUpload recusa arquivo grande, adiciona pelo seletor e remove", async () => {
  const { FileUpload, fileKind, fileUploadStatus } = require("../src");
  expect([fileKind("a.PDF").kind, fileKind("a.PDF").label, fileKind("semext").label]).toEqual(["document", "PDF", "ARQ"]);
  expect(fileUploadStatus("uploading", 2, 41.6)).toBe("Enviando 2 arquivos: 42%.");
  const lists: string[][] = [];
  let pick = [{ name: "grande.mov", size: 20 * 1024 * 1024 }];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><FileUpload multiple pickFiles={async () => pick} onFilesChange={(f: { name: string }[]) => lists.push(f.map((x) => x.name))} /></RefyProvider>); });
  const chooseBtn = () => hosts(tree, (p) => p.accessibilityLabel === "Escolher arquivos")[0];
  await act(async () => { chooseBtn().props.onClick({}); });
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "grande.mov excede o limite de 10 MB.")).toBe(true);
  pick = [{ name: "nota.pdf", size: 2048 }];
  await act(async () => { chooseBtn().props.onClick({}); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Remover nota.pdf")[0].props.onClick({}); });
  expect(lists).toEqual([["nota.pdf"], []]);
});

test("VoiceRecorder troca pausar por retomar e formata a duração", () => {
  const { VoiceRecorder, formatDuration } = require("../src");
  expect([formatDuration(47), formatDuration(605.9), formatDuration(-3)]).toEqual(["00:47", "10:05", "00:00"]);
  const log: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><VoiceRecorder state="listening" level={50} onPause={() => log.push("pause")} /></RefyProvider>); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Pausar gravação")[0].props.onClick({}); });
  act(() => { tree.update(<RefyProvider><VoiceRecorder state="paused" onResume={() => log.push("resume")} /></RefyProvider>); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Retomar gravação")[0].props.onClick({}); });
  expect(log).toEqual(["pause", "resume"]);
  act(() => tree.unmount());
});

test("VoiceRecorder compacto: uma linha, descartar e enviar, pausar só com onPause", () => {
  const { VoiceRecorder } = require("../src");
  const log: string[] = [];
  let tree!: ReturnType<typeof create>;
  const el = (state: string, withPause: boolean) => <RefyProvider><VoiceRecorder variant="compact" state={state} duration={3} level={60} onCancel={() => log.push("cancel")} onFinish={() => log.push("finish")} onPause={withPause ? () => log.push("pause") : undefined} onResume={() => log.push("resume")} /></RefyProvider>;
  act(() => { tree = create(el("listening", false)); });
  expect(hosts(tree, (p) => p.accessibilityLabel === "Gravando áudio" && p.role === "group").length).toBeGreaterThan(0);
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "Escutando você")).toBe(false);
  expect(hosts(tree, (p) => p.accessibilityLabel === "Pausar gravação")).toHaveLength(0);
  expect(hosts(tree, (p) => p.testID === "voice-bar")).toHaveLength(16);
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Descartar gravação")[0].props.onClick({}); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Enviar gravação")[0].props.onClick({}); });
  act(() => { tree.update(el("listening", true)); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Pausar gravação")[0].props.onClick({}); });
  act(() => { tree.update(el("paused", true)); });
  expect(hosts(tree, (p) => p.accessibilityLabel === "Gravação pausada").length).toBeGreaterThan(0);
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Retomar gravação")[0].props.onClick({}); });
  expect(log).toEqual(["cancel", "finish", "pause", "resume"]);
  act(() => tree.unmount());
});

test("AlertDialog não fecha enquanto confirma e o cancelar fecha", async () => {
  const { AlertDialog } = require("../src");
  const log: unknown[] = [];
  let tree!: ReturnType<typeof create>;
  const el = (pending: boolean) => <RefyProvider><AlertDialog open pending={pending} title="Apagar?" onOpenChange={(o: boolean) => log.push(o)} onConfirm={() => log.push("ok")}>Some tudo.</AlertDialog></RefyProvider>;
  act(() => { tree = create(el(false)); });
  await act(async () => {});
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Apagar")[0]?.props.onClick({}); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Confirmar")[0].props.onClick({}); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Cancelar")[0].props.onClick({}); });
  expect(log).toEqual(["ok", false]);
  act(() => { tree.update(el(true)); });
  expect(hosts(tree, (p) => p.accessibilityLabel === "Cancelar")[0].props.accessibilityState.disabled).toBe(true);
  act(() => tree.unmount());
});

test("Drawer fecha no ✕", async () => {
  const { Drawer } = require("../src");
  const log: boolean[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Drawer open side="bottom" title="Filtros" onOpenChange={(o: boolean) => log.push(o)}>Corpo</Drawer></RefyProvider>); });
  await act(async () => {});
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Fechar")[0].props.onClick({}); });
  expect(log).toEqual([false]);
  act(() => tree.unmount());
});

test("Timeline formata a data no fuso e EventTimeline agrupa por dia", () => {
  const { Timeline, milestoneDate, groupEvents } = require("../src");
  expect(milestoneDate("2026-01-01T02:00:00Z", "pt-BR", "America/Sao_Paulo").day).toBe("31");
  const groups = groupEvents([{ id: "a", timestamp: "2026-11-04T10:00:00Z", title: "A" }, { id: "b", timestamp: "2026-11-05T10:00:00Z", title: "B" }, { id: "c", timestamp: "2026-11-05T12:00:00Z", title: "C" }], "America/Sao_Paulo", true);
  expect(groups.map(([k, g]: [string, { items: { id: string }[] }]) => [k, g.items.map((i) => i.id)])).toEqual([["2026-11-05", ["c", "b"]], ["2026-11-04", ["a"]]]);
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Timeline items={[]} /></RefyProvider>); });
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "Nenhum marco ainda")).toBe(true);
});

test("Matrix2x2 seleciona e desmarca e a cor vai de crítico a informação", () => {
  const { Matrix2x2, priorityMix } = require("../src");
  expect([priorityMix(0, 4), priorityMix(3, 4), priorityMix(0, 1)]).toEqual([100, 0, 100]);
  const log: (string | null)[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Matrix2x2 points={[{ id: "a", label: "A", x: 10, y: 10 }]} onPointClick={(p: { id: string } | null) => log.push(p?.id ?? null)} /></RefyProvider>); });
  const point = () => hosts(tree, (p) => p.accessibilityLabel === "1: A")[0];
  act(() => { point().props.onClick({}); });
  expect(point().props.accessibilityState.selected).toBe(true);
  act(() => { point().props.onClick({}); });
  expect(log).toEqual(["a", null]);
});

test("PropertyCard em deck mostra as decisões mesmo sem actions", () => {
  const { PropertyCard } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><PropertyCard layout="deck" title="Casa" media={[{ src: "https://x/1.jpg", alt: "Casa" }]} /></RefyProvider>); });
  expect(hosts(tree, (p) => p.accessibilityLabel === "Decisões sobre o item")).toHaveLength(1);
  act(() => { tree.update(<RefyProvider><PropertyCard title="Casa" media={[{ src: "https://x/1.jpg", alt: "Casa" }]} /></RefyProvider>); });
  expect(hosts(tree, (p) => p.accessibilityLabel === "Decisões sobre o item")).toHaveLength(0);
});

test("tableRows busca, filtra e ordena como a web", () => {
  const { tableRows } = require("../src");
  type R = { id: string; t: string; g: string; a: number | null };
  const rows: R[] = [{ id: "1", t: "Ária", g: "Eng", a: 1972 }, { id: "2", t: "baião", g: "Design", a: null }, { id: "3", t: "Coco", g: "Eng", a: 1968 }];
  const cols = [
    { key: "t", header: "T", cell: (r: R) => r.t, sortable: true },
    { key: "g", header: "G", cell: (r: R) => r.g, filterable: true },
    { key: "a", header: "A", cell: (r: R) => String(r.a), sortable: true, sortValue: (r: R) => r.a },
  ];
  expect(tableRows(rows, cols, { sortKey: "t", sortDir: "asc" }).map((r: R) => r.id)).toEqual(["1", "2", "3"]);
  expect(tableRows(rows, cols, { sortKey: "a", sortDir: "asc" }).map((r: R) => r.id)).toEqual(["3", "1", "2"]);
  expect(tableRows(rows, cols, { sortKey: "a", sortDir: "desc" }).map((r: R) => r.id)).toEqual(["1", "3", "2"]);
  expect(tableRows(rows, cols, { filters: { g: ["Eng"] } }).map((r: R) => r.id)).toEqual(["1", "3"]);
  expect(tableRows(rows, cols, { query: "coco" }).map((r: R) => r.id)).toEqual(["3"]);
});

test("Table pagina, mostra vazio e erro", () => {
  const { Table } = require("../src");
  const rows = Array.from({ length: 7 }, (_, i) => ({ id: String(i), n: `Arquivo ${i}` }));
  const cols = [{ key: "n", header: "Nome", cell: (r: { n: string }) => r.n }];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Table caption="Arquivos" rowKey={(r: { id: string }) => r.id} columns={cols} rows={rows} pagination={{ pageSize: 5 }} /></RefyProvider>); });
  const texts = () => tree.root.findAllByType(Text).map((n) => n.props.children).flat();
  expect(texts()).toContain("Arquivo 4");
  expect(texts()).not.toContain("Arquivo 5");
  act(() => { tree.update(<RefyProvider><Table caption="Arquivos" columns={cols} rows={[]} empty="Nada aqui" /></RefyProvider>); });
  expect(texts()).toContain("Nada aqui");
  act(() => { tree.unmount(); });
});

test("kanbanBlocked e kanbanMove respeitam WIP e transições", () => {
  const { kanbanBlocked, kanbanMove } = require("../src");
  const cols = [
    { id: "a", title: "A", items: [{ id: "1", title: "Um" }, { id: "2", title: "Dois" }] },
    { id: "b", title: "B", items: [{ id: "3", title: "Três" }], wipLimit: 1 },
    { id: "c", title: "C", items: [] },
  ];
  expect(kanbanBlocked(cols, "a", "b")).toBeTruthy();
  expect(kanbanBlocked(cols, "a", "c")).toBeFalsy();
  expect(kanbanBlocked(cols, "a", "c", undefined, { a: ["b"] })).toBeTruthy();
  const moved = kanbanMove(cols, "1", "a", "c");
  expect(moved[0].items.map((i: { id: string }) => i.id)).toEqual(["2"]);
  expect(moved[2].items.map((i: { id: string }) => i.id)).toEqual(["1"]);
  expect(cols[0].items).toHaveLength(2);
});

test("swipeDecision decide a partir de 72 pt", () => {
  const { swipeDecision } = require("../src");
  expect([swipeDecision(-72), swipeDecision(-71), swipeDecision(0), swipeDecision(71), swipeDecision(72)]).toEqual(["reject", undefined, undefined, undefined, "visit"]);
});

test("Questionnaire exige resposta, avança e envia", () => {
  const { Questionnaire } = require("../src");
  const sent: Record<string, string>[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Questionnaire onSubmit={(a: Record<string, string>) => sent.push(a)} questions={[{ id: "a", title: "Nome", required: true }, { id: "b", title: "Cor", options: [{ value: "azul", label: "Azul" }] }]} /></RefyProvider>); });
  const texts = () => tree.root.findAllByType(Text).map((n) => n.props.children).flat().join("|");
  const button = (label: string) => tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.onClick === "function" && n.findAllByType(Text).some((x) => x.props.children === label))[0];
  act(() => { button("Continuar").props.onClick({}); });
  expect(texts()).toContain("Responda para continuar.");
  act(() => { tree.root.findAllByType(TextInput)[0].props.onChangeText("Ana"); });
  act(() => { button("Continuar").props.onClick({}); });
  expect(texts()).toContain("Pergunta 2 de 2");
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Azul")[0].props.onClick({}); });
  act(() => { button("Enviar respostas").props.onClick({}); });
  expect(sent).toEqual([{ a: "Ana", b: "azul" }]);
  expect(texts()).toContain("Respostas enviadas.");
});

test("GuidedTour avança, volta e conclui", () => {
  const { GuidedTour, GuidedTourAnchor } = require("../src");
  const done: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><GuidedTour defaultOpen onComplete={() => done.push("fim")} onStepChange={(id: string) => done.push(id)} steps={[{ id: "a", title: "Primeiro", description: "Um" }, { id: "b", title: "Segundo", description: "Dois" }]}>
    <GuidedTourAnchor stepId="a"><Text>Alvo A</Text></GuidedTourAnchor>
    <GuidedTourAnchor stepId="b"><Text>Alvo B</Text></GuidedTourAnchor>
  </GuidedTour></RefyProvider>); });
  const button = (label: string) => tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.onClick === "function" && n.findAllByType(Text).some((x) => x.props.children === label))[0];
  const texts = () => tree.root.findAllByType(Text).map((n) => n.props.children).flat();
  expect(texts()).toContain("Primeiro");
  act(() => { button("Próximo").props.onClick({}); });
  expect(texts()).toContain("Segundo");
  act(() => { button("Concluir").props.onClick({}); });
  expect(done).toEqual(["b", "fim"]);
  act(() => { tree.unmount(); });
});

test("Coverflow seleciona, ativa e calcula o destino do arrasto", () => {
  const { Coverflow, coverflowTarget } = require("../src");
  expect([coverflowTarget(1, -130, 272, 4), coverflowTarget(1, -140, 272, 4), coverflowTarget(0, 900, 272, 4), coverflowTarget(3, -900, 272, 4)]).toEqual([1, 2, 0, 3]);
  const log: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Coverflow items={[{ id: "a", label: "A" }, { id: "b", label: "B" }]} renderItem={(i: { label: string }) => i.label} onSelectionChange={(id: string) => log.push(`sel:${id}`)} onActivate={(i: { id: string }) => log.push(`act:${i.id}`)} /></RefyProvider>); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "B")[0].props.onClick({}); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "B")[0].props.onClick({}); });
  expect(log).toEqual(["sel:b", "act:b"]);
  expect(hosts(tree, (p) => p.accessibilityLabel === "Próximo conteúdo")[0].props.accessibilityState.disabled).toBe(true);
  act(() => { tree.update(<RefyProvider><Coverflow items={[]} renderItem={() => null} /></RefyProvider>); });
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "Nenhum conteúdo disponível.")).toBe(true);
});

test("Coverflow com loop dá a volta e com autoplay avança, pausa e para no fim sem loop", () => {
  const { Coverflow, coverflowPosition, coverflowLoopTarget } = require("../src");
  expect([coverflowLoopTarget(0, -300, 272, 2), coverflowLoopTarget(1, 300, 272, 2), coverflowLoopTarget(0, 900, 272, 5), coverflowLoopTarget(0, 100, 272, 5)]).toEqual([1, 0, -2, 0]);
  expect([coverflowPosition(3, 0, 4, true), coverflowPosition(1, 3, 4, true), coverflowPosition(2, 0, 4, true, 1), coverflowPosition(2, 0, 4, true, -1), coverflowPosition(3, 0, 4, false)]).toEqual([-1, 2, -2, 2, 3]);
  // Com dois itens, o outro cartão fica do lado que o arrasto revela: dedo para a direita (+1) mostra o da esquerda.
  expect([coverflowPosition(1, 0, 2, true, 1), coverflowPosition(1, 0, 2, true, -1)]).toEqual([-1, 1]);
  const items = [{ id: "a", label: "A" }, { id: "b", label: "B" }, { id: "c", label: "C" }];
  const log: string[] = [];
  jest.useFakeTimers();
  let tree!: ReturnType<typeof create>;
  const host = (label: string) => hosts(tree, (p) => p.accessibilityLabel === label)[0];
  act(() => { tree = create(<RefyProvider><Coverflow loop items={items} defaultSelectedId="c" renderItem={(i: { label: string }) => i.label} onSelectionChange={(id: string) => log.push(id)} /></RefyProvider>); });
  expect(host("Próximo conteúdo").props.accessibilityState.disabled).toBe(false);
  act(() => { host("Próximo conteúdo").props.onClick({}); });
  act(() => { host("Conteúdo anterior").props.onClick({}); });
  expect(log).toEqual(["a", "c"]);
  expect(hosts(tree, (p) => p.accessibilityLabel === "Pausar avanço automático")).toHaveLength(0);
  log.length = 0;
  act(() => { tree.update(<RefyProvider><Coverflow key="auto" autoplay={{ interval: 10 }} items={items} renderItem={(i: { label: string }) => i.label} onSelectionChange={(id: string) => log.push(id)} /></RefyProvider>); });
  act(() => { jest.advanceTimersByTime(1999); });
  expect(log).toEqual([]);
  act(() => { jest.advanceTimersByTime(1); });
  expect(log).toEqual(["b"]);
  act(() => { host("Pausar avanço automático").props.onClick({}); });
  expect(host("Pausar avanço automático").props.accessibilityState).toMatchObject({ checked: true });
  act(() => { jest.advanceTimersByTime(5000); });
  expect(log).toEqual(["b"]);
  act(() => { host("Pausar avanço automático").props.onClick({}); });
  act(() => { jest.advanceTimersByTime(2000); });
  act(() => { jest.advanceTimersByTime(10000); });
  expect(log).toEqual(["b", "c"]);
  // Dois dedos no carrossel e um fora, que começou no mesmo lote (vem em changedTouches): o React
  // Native entrega um evento por dedo, com o identifier dele, e só os de dentro seguram a pausa.
  log.length = 0;
  act(() => { tree.update(<RefyProvider><Coverflow key="auto2" loop autoplay={{ interval: 10 }} items={items} renderItem={(i: { label: string }) => i.label} onSelectionChange={(id: string) => log.push(id)} /></RefyProvider>); });
  const root = host("Explorar conteúdos");
  const ev = (id: number, touches: number[], batch = [id, 9]) => ({ nativeEvent: { identifier: id, changedTouches: batch.map((identifier) => ({ identifier })), touches: touches.map((identifier) => ({ identifier })) } });
  act(() => { root.props.onTouchStart(ev(1, [1, 9])); });
  act(() => { root.props.onTouchStart(ev(2, [1, 2, 9])); });
  act(() => { jest.advanceTimersByTime(5000); });
  expect(log).toEqual([]);
  act(() => { root.props.onTouchEnd(ev(1, [2, 9], [1])); });
  act(() => { jest.advanceTimersByTime(5000); });
  expect(log).toEqual([]);
  act(() => { root.props.onTouchEnd(ev(2, [9], [2])); });
  act(() => { jest.advanceTimersByTime(2000); });
  expect(log).toEqual(["b"]);
  // Dois dedos de dentro que saem no mesmo evento: os dois saem da conta.
  act(() => { root.props.onTouchStart(ev(3, [3], [3])); });
  act(() => { root.props.onTouchStart(ev(4, [3, 4], [4])); });
  act(() => { root.props.onTouchEnd(ev(3, [], [3, 4])); });
  act(() => { jest.advanceTimersByTime(2000); });
  expect(log).toEqual(["b", "c"]);
  act(() => { tree.unmount(); });
  jest.useRealTimers();
});

test("groupVisitTimes junta horários de 30 em 30 minutos", () => {
  const { groupVisitTimes } = require("../src");
  expect(groupVisitTimes(["10:00", "09:00", "09:30", "14:00", "09:30"])).toEqual(["09h–10h30", "14h–14h30"]);
  expect(groupVisitTimes([])).toEqual([]);
});

test("VisitSchedulePicker marca horário e resume em faixa", () => {
  const { VisitSchedulePicker } = require("../src");
  const log: Record<string, string[]>[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><VisitSchedulePicker defaultActiveDate={new Date(2026, 10, 10)} minDate={new Date(2026, 10, 1)} onChange={(v: Record<string, string[]>) => log.push(v)} /></RefyProvider>); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "09:00")[0].props.onClick({}); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "09:30")[0].props.onClick({}); });
  expect(log.at(-1)).toEqual({ "2026-11-10": ["09:00", "09:30"] });
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "09h–10h")).toBe(true);
});

test("geoAreaLists e GeoAreaPicker incluem e tiram bairros", () => {
  const { geoAreaLists, GeoAreaPicker } = require("../src");
  const n = [{ id: "a", label: "A", distance: 0 }, { id: "b", label: "B", distance: 1 }, { id: "c", label: "C", distance: 3 }];
  const r = geoAreaLists(n, "a", 2, ["b", "c"]);
  expect([r.included.map((x: { id: string }) => x.id), r.excluded.length, r.extras.length]).toEqual([["a", "b"], 0, 1]);
  const ids: string[][] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><GeoAreaPicker neighborhoods={n} baseId="a" onIncludedIdsChange={(v: string[]) => ids.push(v)} /></RefyProvider>); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Incluir B na busca")[0].props.onClick({}); });
  expect(ids).toEqual([["b"]]);
  expect(hosts(tree, (p) => p.accessibilityLabel === "Remover B da busca")).toHaveLength(1);
  act(() => { tree.unmount(); });
});

test("IntentComposer escreve, usa exemplo, envia e trava no processamento", () => {
  const { IntentComposer, nextIntentFilters } = require("../src");
  const g = { id: "g", label: "G", mode: "multiple", options: [] };
  expect(nextIntentFilters({ g: ["x"] }, g, "x")).toEqual({ g: [] });
  expect(nextIntentFilters({ g: ["x"] }, { ...g, mode: "single" }, "y")).toEqual({ g: ["y"] });
  const sent: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><IntentComposer examples={["Casa com quintal"]} onSubmit={() => sent.push("ok")} /></RefyProvider>); });
  const button = (label: string) => tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.onClick === "function" && n.findAllByType(Text).some((x) => x.props.children === label))[0];
  act(() => { button("Casa com quintal").props.onClick({}); });
  expect(tree.root.findAllByType(TextInput)[0].props.value).toBe("Casa com quintal");
  act(() => { button("Continuar").props.onClick({}); });
  expect(sent).toEqual(["ok"]);
  act(() => { tree.update(<RefyProvider><IntentComposer state="processing" defaultValue="x" /></RefyProvider>); });
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "Organizando o que você contou")).toBe(true);
  act(() => { tree.unmount(); });
});

test("ApprovalWorkbench conta concluídos e troca o item ativo", () => {
  const { ApprovalWorkbench, Trace } = require("../src");
  const log: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><ApprovalWorkbench activeId="a" onActiveChange={(id: string) => log.push(id)} items={[{ id: "a", label: "A", state: "complete" }, { id: "b", label: "B", state: "not-started" }]}><Text>Editor</Text></ApprovalWorkbench></RefyProvider>); });
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "1 de 2 concluídos")).toBe(true);
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "B, Não iniciado")[0].props.onClick({}); });
  expect(log).toEqual(["b"]);
  act(() => { tree.update(<RefyProvider><Trace steps={[{ id: "1", title: "Ler", status: "error", detail: "{}" }]} /></RefyProvider>); });
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "Erro")).toBe(true);
});

test("LineChart some com a série desligada na legenda e mostra a tabela de dados", () => {
  const { LineChart } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><LineChart title="V" label="V" series={[{ name: "A", data: [1, 2] }, { name: "B", data: [2, 3] }]} /></RefyProvider>); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "A")[0].props.onClick({}); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "B")[0].props.onClick({}); });
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "Selecione uma série na legenda.")).toBe(true);
  expect(JSON.stringify(tree.toJSON())).toContain("Ver dados de V");
  act(() => { tree.update(<RefyProvider><LineChart title="V" label="V" data={[]} /></RefyProvider>); });
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "Sem dados para este período.")).toBe(true);
});

test("DonutChart e BarChart dizem os valores ao leitor de tela", () => {
  const { DonutChart, BarChart } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><DonutChart label="Meta" value={64} /><BarChart title="B" label="Bairros" items={[{ label: "Horto", value: 3 }]} /></RefyProvider>); });
  expect(hosts(tree, (p) => p.accessibilityLabel === "Meta: 64%")).toHaveLength(1);
  expect(hosts(tree, (p) => p.accessibilityLabel === "Bairros: Horto 3")).toHaveLength(1);
});

test("D3Chart desenha as famílias da web no SVG nativo", () => {
  const { D3Chart } = require("../src");
  const { Path, Rect, Circle } = require("react-native-svg");
  const cases = [
    { type: "bar", series: [{ id: "a", label: "A", data: [{ x: "Jan", y: 3 }, { x: "Fev", y: 5 }] }] },
    { type: "donut", items: [{ id: "a", label: "A", value: 3 }, { id: "b", label: "B", value: 1 }] },
    { type: "treemap", root: { id: "r", name: "R", children: [{ id: "a", name: "A", value: 3 }, { id: "b", name: "B", value: 2 }] } },
    { type: "sankey", network: { nodes: [{ id: "a", label: "A" }, { id: "b", label: "B" }], links: [{ source: "a", target: "b", value: 2 }] } },
    { type: "heatmap", cells: [{ x: "Seg", y: "Manhã", value: 3 }, { x: "Ter", y: "Manhã", value: 1 }] },
    { type: "radar", series: [{ id: "a", label: "A", data: [{ x: "Preço", y: 3 }, { x: "Área", y: 4 }, { x: "Vagas", y: 2 }] }] },
  ];
  for (const props of cases) {
    let tree!: ReturnType<typeof create>;
    act(() => { tree = create(<RefyProvider><D3Chart title="T" label="T" {...props} /></RefyProvider>); });
    const view = tree.root.findAll((n) => typeof n.props.onLayout === "function")[0];
    act(() => { view.props.onLayout({ nativeEvent: { layout: { width: 360, height: 300 } } }); });
    const shapes = tree.root.findAllByType(Path).length + tree.root.findAllByType(Rect).length + tree.root.findAllByType(Circle).length;
    expect([props.type, shapes > 1]).toEqual([props.type, true]);
    expect(tree.root.findAll((n) => n.props.accessibilityRole === "alert")).toHaveLength(0);
    act(() => { tree.unmount(); });
  }
});

test("D3Chart com stream: o ponto escolhido continua o mesmo quando a janela anda, e ligar o stream não corta o histórico", () => {
  const { D3Chart } = require("../src");
  const { Circle } = require("react-native-svg");
  let push!: (b: { seriesId: string; points: { x: number; y: number }[] }[]) => void;
  const subscribe = (p: typeof push) => { push = p; return () => {}; };
  const series = [{ id: "a", label: "A", data: [{ x: 1, y: 2 }, { x: 2, y: 3 }, { x: 3, y: 1 }] }];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><D3Chart type="line" title="T" label="T" stream={{ subscribe, maxPoints: 3 }} series={series} /></RefyProvider>); });
  const view = tree.root.findAll((n) => typeof n.props.onLayout === "function")[0];
  act(() => { view.props.onLayout({ nativeEvent: { layout: { width: 360, height: 300 } } }); });
  const plot = () => hosts(tree, (p) => p.accessibilityRole === "adjustable" && p.accessibilityLabel === "T")[0];
  act(() => { plot().props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
  act(() => { plot().props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
  expect(plot().props.accessibilityValue.text.startsWith("2:")).toBe(true);
  act(() => { push([{ seriesId: "a", points: [{ x: 4, y: 5 }] }]); });
  expect(plot().props.accessibilityValue.text.startsWith("2:")).toBe(true);
  act(() => { tree.unmount(); });
  // 200 pontos sem stream; ligar o stream com maxPoints 300 mantém os 200.
  const long = [{ id: "a", label: "A", data: Array.from({ length: 200 }, (_, i) => ({ x: i, y: i % 7 })) }];
  act(() => { tree = create(<RefyProvider><D3Chart type="line" title="T" label="T" series={long} /></RefyProvider>); });
  act(() => { tree.root.findAll((n) => typeof n.props.onLayout === "function")[0].props.onLayout({ nativeEvent: { layout: { width: 360, height: 300 } } }); });
  act(() => { tree.update(<RefyProvider><D3Chart type="line" title="T" label="T" series={long} stream={{ subscribe, maxPoints: 300 }} /></RefyProvider>); });
  expect(tree.root.findAllByType(Circle).filter((c) => c.props.r === 3)).toHaveLength(200);
  // Desligar o stream leva junto o aviso do lote recusado.
  act(() => { push([{ seriesId: "a", points: [{ x: 200, y: 1 }] }]); });
  expect(tree.root.findAllByType(Circle).filter((c) => c.props.r === 3)).toHaveLength(201);
  act(() => { push([{ seriesId: "x", points: [{ x: 500, y: 1 }] }]); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "alert").length).toBeGreaterThan(0);
  act(() => { tree.update(<RefyProvider><D3Chart type="line" title="T" label="T" series={long} /></RefyProvider>); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "alert")).toHaveLength(0);
  // Religar o stream começa da série inteira, sem o aviso velho.
  act(() => { tree.update(<RefyProvider><D3Chart type="line" title="T" label="T" series={long} stream={{ subscribe, maxPoints: 300 }} /></RefyProvider>); });
  expect(tree.root.findAllByType(Circle).filter((c) => c.props.r === 3)).toHaveLength(200);
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "alert")).toHaveLength(0);
  act(() => { tree.unmount(); });
  // Medidas de hora em hora num dia: o rótulo do X é o mesmo, e o leitor de tela ainda anda ponto a ponto.
  const hourly = [{ id: "h", label: "H", data: [9, 10, 11].map((h, i) => ({ x: new Date(2026, 0, 5, h), y: (i + 1) * 10 })) }];
  act(() => { tree = create(<RefyProvider><D3Chart type="line" title="T" label="T" stream={{ subscribe, maxPoints: 3 }} series={hourly} /></RefyProvider>); });
  act(() => { tree.root.findAll((n) => typeof n.props.onLayout === "function")[0].props.onLayout({ nativeEvent: { layout: { width: 360, height: 300 } } }); });
  const read: string[] = [];
  for (let i = 0; i < 3; i++) {
    act(() => { plot().props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
    read.push(plot().props.accessibilityValue.text.split(" ").at(-1));
  }
  expect(read).toEqual(["10", "20", "30"]);
  act(() => { tree.unmount(); });
  // Sem stream, duas folhas de mesmo nome no treemap continuam itens diferentes para o leitor de tela.
  act(() => { tree = create(<RefyProvider><D3Chart type="treemap" title="M" label="M" root={{ id: "r", name: "R", children: [{ id: "a", name: "Igual", value: 3 }, { id: "b", name: "Igual", value: 2 }] }} /></RefyProvider>); });
  act(() => { tree.root.findAll((n) => typeof n.props.onLayout === "function")[0].props.onLayout({ nativeEvent: { layout: { width: 360, height: 300 } } }); });
  const map = () => hosts(tree, (p) => p.accessibilityRole === "adjustable" && p.accessibilityLabel === "M")[0];
  const seen = new Set<string>();
  for (let i = 0; i < 2; i++) {
    act(() => { map().props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
    seen.add(map().props.accessibilityValue.text);
  }
  expect(seen.size).toBe(2);
  act(() => { tree.unmount(); });
});

test("D3Chart com legenda à direita: o gráfico guarda a largura, e faixa e tabela vão abaixo", () => {
  const { D3Chart } = require("../src");
  const flat = (style: unknown) => require("react-native").StyleSheet.flatten(style);
  const series = [{ id: "a", label: "Receita recorrente mensal da operação inteira", data: [{ x: 1, y: 2 }, { x: 2, y: 3 }] }, { id: "b", label: "B", data: [{ x: 1, y: 1 }, { x: 2, y: 2 }] }];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><D3Chart type="line" title="T" label="T" brush legend={{ position: "right" }} series={series} /></RefyProvider>); });
  const measure = () => tree.root.findAll((n) => typeof n.props.onLayout === "function")[0];
  // A margem não cabe em 60: aparece o erro, e a medida segue montada para a largura seguinte.
  act(() => { measure().props.onLayout({ nativeEvent: { layout: { width: 220, height: 300 } } }); });
  act(() => { measure().props.onLayout({ nativeEvent: { layout: { width: 60, height: 300 } } }); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "alert").length).toBeGreaterThan(0);
  // A legenda segue reservando a largura com o erro: se sumisse, a medida alternaria entre erro e gráfico.
  expect(tree.root.findAll((n) => n.props.accessibilityLabel === "Séries de T").length).toBeGreaterThan(0);
  act(() => { measure().props.onLayout({ nativeEvent: { layout: { width: 220, height: 300 } } }); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "alert")).toHaveLength(0);
  // A legenda tem teto de largura, e a faixa e a tabela não ficam na fileira do gráfico.
  const row = tree.root.findAll((n) => typeof n.type === "string" && flat(n.props.style)?.flexDirection === "row" && n.findAll((c) => c.props.accessibilityLabel === "Séries de T").length > 0).at(-1)!;
  expect(row.findAll((c) => flat(c.props.style)?.maxWidth === "40%").length).toBeGreaterThan(0);
  expect(row.findAll((c) => c.props.label === "Faixa visível")).toHaveLength(0);
  expect(row.findAll((c) => c.props.title === "Ver dados de T")).toHaveLength(0);
  act(() => { tree.unmount(); });
});

test("D3Chart de área recebe stream, preenche em gradiente e dá a tabela de dados com o rótulo pedido", () => {
  const { D3Chart } = require("../src");
  const { Path, LinearGradient, Circle } = require("react-native-svg");
  let push!: (b: { seriesId: string; points: { x: number; y: number }[] }[]) => void;
  const subscribe = (p: typeof push) => { push = p; return () => {}; };
  const series = [{ id: "a", label: "A", data: [{ x: 1, y: 2 }, { x: 2, y: 3 }] }];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><D3Chart type="area" title="Vendas" label="Vendas" areaFill="gradient" dataTableLabel="Ver a tabela" stream={{ subscribe, maxPoints: 3 }} series={series} /></RefyProvider>); });
  const view = tree.root.findAll((n) => typeof n.props.onLayout === "function")[0];
  act(() => { view.props.onLayout({ nativeEvent: { layout: { width: 360, height: 300 } } }); });
  expect(tree.root.findAllByType(LinearGradient)).toHaveLength(1);
  expect(tree.root.findAllByType(Path).some((p) => String(p.props.fill).startsWith("url(#fill-"))).toBe(true);
  expect(tree.root.findAll((n) => n.props.title === "Ver a tabela")).not.toHaveLength(0);
  const marks = () => tree.root.findAllByType(Circle).filter((c) => c.props.r === 3).length;
  expect(marks()).toBe(2);
  act(() => { push([{ seriesId: "a", points: [{ x: 3, y: 4 }, { x: 4, y: 1 }] }]); });
  expect(marks()).toBe(3);
  act(() => { push([{ seriesId: "x", points: [{ x: 5, y: 1 }] }]); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "alert").length).toBeGreaterThan(0);
  act(() => { tree.unmount(); });
});

test("D3Chart aceita renderMark e renderOverlay com o SVG da web, em line e nas outras famílias", () => {
  const { D3Chart } = require("../src");
  const { Rect, Line: SvgLine } = require("react-native-svg");
  const series = [{ id: "a", label: "A", data: [{ x: 1, y: 2 }, { x: 2, y: 3 }] }];
  const mark = (m: { id: string; x?: number; y?: number }) => <rect key={m.id} data-mark={m.id} x={(m.x ?? 0) - 2} y={(m.y ?? 0) - 2} width={4} height={4} fill="currentColor" />;
  const scales: string[] = [];
  const overlay = (c: { left: number; width: number; right: number; top: number; scene: { xScale?: unknown; yScale?: unknown; xInvert?: unknown } }) => (scales.push([c.scene.xScale, c.scene.yScale, c.scene.xInvert].map((f) => typeof f).join()), <line data-overlay x1={c.left} x2={c.width - c.right} y1={c.top} y2={c.top} stroke="var(--ink-1)" strokeWidth={7} />);
  for (const props of [{ type: "line", series }, { type: "scatter", series }]) {
    let tree!: ReturnType<typeof create>;
    act(() => { tree = create(<RefyProvider><D3Chart title="T" label="T" renderMark={mark} renderOverlay={overlay} {...props} /></RefyProvider>); });
    const view = tree.root.findAll((n) => typeof n.props.onLayout === "function")[0];
    act(() => { view.props.onLayout({ nativeEvent: { layout: { width: 360, height: 300 } } }); });
    expect([props.type, tree.root.findAllByType(Rect).filter((r) => r.props.width === 4).length]).toEqual([props.type, 2]);
    expect(tree.root.findAllByType(SvgLine).filter((l) => l.props.strokeWidth === 7).map((l) => l.props.stroke.startsWith("var("))).toEqual([false]);
    // O overlay recebe as escalas da cena, como na web, para desenhar uma meta ou uma faixa no eixo.
    expect([props.type, scales.at(-1)]).toEqual([props.type, "function,function,function"]);
    act(() => { tree.unmount(); });
  }
});

test("D3Chart com zoom e brush: botões, pinça e faixa do eixo X, como na web", () => {
  const { D3Chart } = require("../src");
  const { constrainViewport, visibleRange, windowViewport } = require("../src/chart/navigation");
  const layout = { width: 360, height: 300, top: 24, right: 20, bottom: 42, left: 52 };
  expect(constrainViewport({ k: 40, x: 500, y: 9 }, layout, "x", 16)).toEqual({ k: 16, x: 52 - 16 * 52, y: 0 });
  expect(visibleRange(windowViewport([0.25, 0.75], layout, 16), layout).map((v: number) => +v.toFixed(3))).toEqual([0.25, 0.75]);
  const series = [{ id: "a", label: "A", data: Array.from({ length: 10 }, (_, i) => ({ x: i, y: i % 3 })) }];
  const views: { k: number }[] = [];
  const picks: ({ range: number[]; items: { label: string }[] } | null)[] = [];
  const selected: unknown[] = [];
  for (const type of ["line", "scatter"]) {
    views.length = 0; picks.length = 0; selected.length = 0;
    let tree!: ReturnType<typeof create>;
    act(() => { tree = create(<RefyProvider><D3Chart type={type} title="T" label="T" onSelect={(d: unknown) => selected.push(d)} zoom={{ onChange: (v: { k: number }) => views.push(v) }} brush={{ onChange: (p: { range: number[]; items: { label: string }[] } | null) => picks.push(p) }} series={series} /></RefyProvider>); });
    const view = tree.root.findAll((n) => typeof n.props.onLayout === "function")[0];
    act(() => { view.props.onLayout({ nativeEvent: { layout: { width: 360, height: 300 } } }); });
    act(() => { hosts(tree, (p) => p.accessibilityLabel === "Aproximar")[0].props.onClick({}); });
    expect([type, views.at(-1)?.k]).toEqual([type, 1.5]);
    expect(picks.at(-1)?.range.length).toBe(2);
    const plot = hosts(tree, (p) => p.accessibilityRole === "adjustable" && p.accessibilityLabel === "T")[0];
    const touch = (x: number) => ({ locationX: x, locationY: 150 });
    act(() => { plot.props.onResponderMove({ nativeEvent: { locationX: 200, locationY: 150, touches: [touch(150), touch(250)] } }); });
    act(() => { plot.props.onResponderMove({ nativeEvent: { locationX: 200, locationY: 150, touches: [touch(100), touch(300)] } }); });
    expect(views.at(-1)?.k).toBe(3);
    // Soltar um dedo de cada vez: o último a sair chega sozinho no release e não pode selecionar.
    act(() => { plot.props.onResponderMove({ nativeEvent: { locationX: 300, locationY: 150, touches: [touch(300)] } }); });
    act(() => { plot.props.onResponderRelease({ nativeEvent: { locationX: 300, locationY: 150, changedTouches: [touch(300)] } }); });
    expect([type, selected.length]).toEqual([type, 0]);
    // Com zoom, a tabela continua com todos os dados, e uma nova pinça é aceita mesmo sem ponto à vista.
    expect(tree.root.findAll((n) => n.props.title === "Ver dados de T").length).toBeGreaterThan(0);
    expect(plot.props.onStartShouldSetResponder()).toBe(true);
    // Um toque simples depois do gesto volta a selecionar.
    act(() => { plot.props.onResponderGrant({ nativeEvent: { locationX: 200, locationY: 150 } }); });
    act(() => { plot.props.onResponderRelease({ nativeEvent: { locationX: 200, locationY: 150, changedTouches: [touch(200)] } }); });
    expect([type, selected.length]).toEqual([type, 1]);
    // A faixa de 0% a 100% pelo Range devolve todos os pontos, inclusive os das duas pontas.
    const range = tree.root.findAll((n) => n.props.label === "Faixa visível" && typeof n.props.onChange === "function")[0];
    act(() => { range.props.onChange([20, 60]); });
    act(() => { range.props.onChange([0, 100]); });
    act(() => { range.props.onChange([10, 40]); });
    // O eixo vai de 0 a 10 (domínio arredondado): 10% e 40% caem exatamente em 1 e 4, e as pontas entram.
    expect([type, picks.at(-1)?.items.map((d) => d.label)]).toEqual([type, ["1", "2", "3", "4"]]);
    act(() => { tree.root.findAll((n) => n.props.children === "Voltar ao todo" && typeof n.props.onPress === "function")[0]?.props.onPress(); });
    expect(views.at(-1)?.k).toBe(1);
    expect(picks.at(-1)).toBe(null);
    act(() => { tree.unmount(); });
  }
  // Faixa de 20% a 30% num eixo de 0 a 1000: 199 e 301 ficam fora, mesmo com a folga do arredondamento.
  for (const type of ["line", "scatter"]) {
    picks.length = 0;
    let tree!: ReturnType<typeof create>;
    act(() => { tree = create(<RefyProvider><D3Chart type={type} title="F" label="F" brush={{ onChange: (p: { range: number[]; items: { label: string }[] } | null) => picks.push(p) }} series={[{ id: "a", label: "A", data: [0, 199, 301, 1000].map((x) => ({ x, y: 1 })) }]} /></RefyProvider>); });
    act(() => { tree.root.findAll((n) => typeof n.props.onLayout === "function")[0].props.onLayout({ nativeEvent: { layout: { width: 360, height: 300 } } }); });
    const range = tree.root.findAll((n) => n.props.label === "Faixa visível" && typeof n.props.onChange === "function")[0];
    act(() => { range.props.onChange([20, 30]); });
    expect([type, picks.at(-1)?.items]).toEqual([type, []]);
    act(() => { tree.unmount(); });
  }
  // Hierarquia: o zoom move o espaço inteiro, e não há faixa do eixo X.
  const { G } = require("react-native-svg");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><D3Chart type="treemap" title="M" label="M" zoom brush root={{ id: "r", name: "R", children: [{ id: "a", name: "A", value: 3 }, { id: "b", name: "B", value: 2 }] }} /></RefyProvider>); });
  const view = tree.root.findAll((n) => typeof n.props.onLayout === "function")[0];
  act(() => { view.props.onLayout({ nativeEvent: { layout: { width: 360, height: 300 } } }); });
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Aproximar")[0].props.onClick({}); });
  expect(tree.root.findAllByType(G).some((g) => String(g.props.transform).includes("scale(1.5)"))).toBe(true);
  expect(tree.root.findAll((n) => n.props.label === "Faixa visível")).toHaveLength(0);
  act(() => { tree.unmount(); });
});

test("ColorField do celular: hexadecimal digitado, sliders e cores do tema, como na web", () => {
  const { ColorField } = require("../src");
  const { TextInput } = require("react-native");
  const log: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><ColorField label="Marca" defaultValue="#2163ad" presets={["#ff0000", "xyz"]} onChange={(h: string) => log.push(h)} /></RefyProvider>); });
  const input = () => tree.root.findByType(TextInput);
  act(() => { input().props.onChangeText("0f0"); });
  act(() => { input().props.onBlur({}); });
  expect(log).toEqual(["#00ff00"]);
  act(() => { input().props.onChangeText("nada"); });
  act(() => { input().props.onSubmitEditing({ nativeEvent: { text: "nada" } }); });
  expect(log).toEqual(["#00ff00"]);
  expect(tree.root.findAll((n) => n.props.error === "Use uma cor hexadecimal, como #2163AD.").length).toBeGreaterThan(0);
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Marca: #00FF00. Abrir o seletor de cor")[0].props.onClick({}); });
  expect(hosts(tree, (p) => p.accessibilityLabel === "#FF0000")).toHaveLength(1);
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "#FF0000")[0].props.onClick({}); });
  expect(log.at(-1)).toBe("#ff0000");
  const hue = tree.root.findAll((n) => n.props.label === "Matiz" && typeof n.props.onChange === "function")[0];
  act(() => { hue.props.onChange(120); });
  expect(log.at(-1)).toBe("#00ff00");
  // Sair do campo na mesma volta em que a última tecla chega ainda aplica o que foi digitado.
  act(() => {
    input().props.onChangeText("00f");
    input().props.onBlur({});
  });
  expect(log.at(-1)).toBe("#0000ff");
  act(() => { tree.unmount(); });
  // Na aparência swatch, o gatilho ocupa a largura da coluna: a caixa do Popover estica com ele.
  const { Popover } = require("../src");
  const { ScrollView } = require("react-native");
  act(() => { tree = create(<RefyProvider><ColorField label="Fundo" appearance="swatch" defaultValue="#2163ad" /></RefyProvider>); });
  expect(tree.root.findByType(Popover).props.style).toEqual({ alignSelf: "stretch" });
  // O painel rola: em tela baixa a luminosidade e as cores do tema continuam ao alcance.
  act(() => { hosts(tree, (p) => p.accessibilityLabel === "Fundo: #2163AD. Abrir o seletor de cor")[0].props.onClick({}); });
  expect(tree.root.findAllByType(ScrollView).length).toBeGreaterThan(0);
  act(() => { tree.unmount(); });
});

test("Rating escolhe no toque, desmarca no segundo toque e lê fração na leitura", () => {
  const { Rating } = require("../src");
  const changes: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Rating label="Sua nota" onChange={(v: number) => changes.push(v)} /><Rating label="Média" readOnly value={4.5} count={12} /></RefyProvider>); });
  const radios = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "radio");
  act(() => { radios()[3].props.onClick({}); });
  act(() => { radios()[3].props.onClick({}); });
  expect(changes).toEqual([4, 0]);
  const image = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "image");
  expect(image.props.accessibilityLabel).toBe("Média: 4,5 de 5, 12 avaliações");
});

test("FollowUp devolve a mensagem da sugestão, não o rótulo", () => {
  const { FollowUp } = require("../src");
  const sent: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><FollowUp suggestions={["Só pagos", { label: "Tabela", message: "Exporte em tabela" }]} onSelect={(m: string) => sent.push(m)} /></RefyProvider>); });
  const buttons = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  act(() => { buttons[0].props.onClick({}); buttons[1].props.onClick({}); });
  expect(sent).toEqual(["Só pagos", "Exporte em tabela"]);
});

test("Agenda agrupa por dia no fuso pedido e põe o dia todo primeiro", () => {
  const { groupAgenda } = require("../src/components/agendaDays");
  const days = groupAgenda([
    { id: "tarde", title: "Tarde", start: "2026-11-25T02:30:00Z" },
    { id: "dia", title: "Dia", start: "2026-11-24" },
    { id: "manha", title: "Manhã", start: "2026-11-24T12:00:00Z" },
  ], "America/Sao_Paulo");
  expect(days.map((d: { key: string; events: { event: { id: string } }[] }) => [d.key, d.events.map((e) => e.event.id)])).toEqual([["2026-11-24", ["dia", "manha", "tarde"]]]);
});

test("TimePicker lê 9, 930 e 21h, abre a lista no horário atual, respeita min/max e mostra o fuso", () => {
  const { TimePicker, parseTime, convertTime, offsetLabel, timeZoneOffset } = require("../src");
  expect(["9", "930", "9:30", "21h", "9pm", "9:30 p. m.", "abc"].map(parseTime)).toEqual(["09:00", "09:30", "09:30", "21:00", "21:00", "21:30", null]);
  expect(convertTime("14:00", "Asia/Tokyo", "America/Sao_Paulo", new Date(2026, 11, 20))).toEqual({ value: "02:00", dayShift: 0 });
  expect(convertTime("08:00", "Asia/Tokyo", "America/Sao_Paulo", new Date(2026, 11, 20))).toEqual({ value: "20:00", dayShift: -1 });
  expect(offsetLabel(timeZoneOffset("Asia/Kolkata"))).toBe("GMT+5:30");
  // pure/time.ts é cópia da web, fora a primeira linha (comentário de origem).
  const source = (file: string) => require("fs").readFileSync(require("path").join(__dirname, file), "utf8").split("\n").slice(1).join("\n");
  expect(source("../src/pure/time.ts")).toBe(source("../../../src/components/TimePicker/time.ts"));
  const changes: (string | null)[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><TimePicker label="Início" defaultValue="09:30" min="08:00" max="18:00" step={30} onChange={(v: string | null) => changes.push(v)} /></RefyProvider>); });
  const input = () => tree.root.findAll((n) => n.type === TextInput && n.props.accessibilityLabel === "Início")[0];
  expect(input().props.value).toBe("09:30");
  act(() => { input().props.onChangeText("21h"); });
  act(() => { input().props.onSubmitEditing(); });
  expect(changes).toEqual([]); // 21h passa do máximo: volta ao valor
  act(() => { input().props.onChangeText("1530"); });
  act(() => { input().props.onSubmitEditing(); });
  expect(changes).toEqual(["15:30"]);
  const toggle = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Horários de Início")[0];
  act(() => { toggle.props.onClick({}); });
  const options = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && typeof n.props.accessibilityState?.selected === "boolean");
  expect(options).toHaveLength(21);
  expect(options.find((o) => o.props.accessibilityState.selected)).toBeTruthy();
  act(() => { options[0].props.onClick({}); });
  expect(changes).toEqual(["15:30", "08:00"]);
  act(() => { tree.unmount(); });

  act(() => { tree = create(<RefyProvider><TimePicker label="Reunião" defaultValue="14:00" timeZone="Asia/Tokyo" timeZones={["America/Sao_Paulo", { value: "Asia/Tokyo", label: "Tóquio" }]} showLocalTime /></RefyProvider>); });
  const all = JSON.stringify(tree.toJSON());
  expect(all).toContain("Fuso horário");
  expect(all).toContain("(GMT+9) Tóquio");
  if (timeZoneOffset("Asia/Tokyo") !== timeZoneOffset(Intl.DateTimeFormat().resolvedOptions().timeZone)) expect(all).toMatch(/14:00 em Tóquio = \d{2}:\d{2} aqui/);
  act(() => { tree.unmount(); });
});

test("Calendar com dayInfo: texto sob o dia, nome com o preço e célula mais alta; sem a prop, igual", () => {
  const { Calendar } = require("../src");
  let tree!: ReturnType<typeof create>;
  const info = (d: Date) => ({ text: `R$ ${400 + d.getDate()}`, label: `R$ ${400 + d.getDate()} por noite`, tone: d.getDate() === 12 ? "positive" : "default" });
  act(() => { tree = create(<RefyProvider><Calendar mode="range" defaultMonth={new Date(2026, 11, 1)} min={new Date(2026, 11, 5)} dayInfo={info} /></RefyProvider>); });
  const days = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && /2026/.test(n.props.accessibilityLabel ?? ""));
  const day = (n: number) => days().find((d) => d.props.accessibilityLabel.includes(` ${n} de dezembro`))!;
  expect(day(12).props.accessibilityLabel).toMatch(/12 de dezembro de 2026, R\$ 412 por noite$/);
  expect(day(4).props.accessibilityState.disabled).toBe(true);
  expect(JSON.stringify(tree.toJSON())).toContain("R$ 412");
  const tall = day(12).props.style.height;
  act(() => { day(10).props.onClick({}); });
  act(() => { day(14).props.onClick({}); });
  expect(day(14).props.accessibilityState.selected).toBe(true);
  act(() => { tree.unmount(); });
  act(() => { tree = create(<RefyProvider><Calendar defaultMonth={new Date(2026, 11, 1)} /></RefyProvider>); });
  expect(day(12).props.accessibilityLabel).not.toMatch(/por noite/);
  expect(day(12).props.style.height).toBe(44);
  expect(tall).toBeGreaterThan(44);
  act(() => { tree.unmount(); });
});

test("NumberInput sobe e desce no toque, para no limite e lê o valor no formato pt-BR", () => {
  const { NumberInput } = require("../src");
  const changes: (number | null)[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><NumberInput label="Quantidade" defaultValue={9} min={1} max={10} onChange={(v: number | null) => changes.push(v)} /><NumberInput label="Peso" defaultValue={1.5} step={0.5} /></RefyProvider>); });
  const buttons = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  const plus = tree.root.findAll((n) => n.props.accessibilityLabel === "Aumentar Quantidade" && typeof n.props.onPressIn === "function")[0];
  act(() => { plus.props.onPressIn(); plus.props.onPressOut(); });
  act(() => { plus.props.onPressIn(); plus.props.onPressOut(); });
  expect(changes).toEqual([10]);
  const fields = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "adjustable");
  expect(fields[0].props.accessibilityValue).toMatchObject({ now: 10, max: 10, text: "10" });
  expect(fields[1].props.accessibilityValue.text).toBe("1,5");
  act(() => { fields[1].props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "adjustable")[1].props.accessibilityValue.now).toBe(2);
  expect(buttons().length).toBeGreaterThan(0);
  act(() => { tree.unmount(); });
});

test("PaymentCardInput formata pela bandeira, valida no aparelho e mostra o erro só depois de sair do campo", () => {
  const { PaymentCardInput } = require("../src");
  const changes: { brand: string; complete: boolean; number: string; expiry: string; errors: object }[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><PaymentCardInput showName onChange={(v: (typeof changes)[number]) => changes.push(v)} /></RefyProvider>); });
  const field = (label: string) => tree.root.findAll((n) => n.type === TextInput && String(n.props.accessibilityLabel).startsWith(label))[0];
  expect(field("Número do cartão").props.autoComplete).toBe("cc-number");
  expect(field("Validade").props.autoComplete).toBe("cc-exp");
  expect(field("Código de segurança").props.autoComplete).toBe("cc-csc");
  expect(field("Nome no cartão").props.autoComplete).toBe("cc-name");
  act(() => { field("Número do cartão").props.onChangeText("3782822463100059"); });
  expect(field("Número do cartão").props.value).toBe("3782 822463 10005");
  expect(field("Número do cartão").props.accessibilityLabel).toBe("Número do cartão, bandeira American Express");
  expect(field("Código de segurança").props.maxLength).toBe(4);
  act(() => { field("Número do cartão").props.onChangeText("4242"); });
  expect(field("Número do cartão").props.accessibilityHint).toBeUndefined();
  act(() => { field("Número do cartão").props.onBlur(); });
  expect(field("Número do cartão").props.accessibilityHint).toBe("O número do cartão está incompleto.");
  expect(tree.root.findAllByType(Text).map((n) => n.props.children)).toContain("O número do cartão está incompleto.");
  act(() => { field("Número do cartão").props.onChangeText("4242424242424242"); });
  act(() => { field("Validade").props.onChangeText("1230"); });
  act(() => { field("Código de segurança").props.onChangeText("123"); });
  expect(changes.at(-1)).toMatchObject({ brand: "visa", number: "4242424242424242", expiry: "12/30", complete: false, errors: { name: "incomplete" } });
  act(() => { field("Nome no cartão").props.onChangeText("ANA SOUZA"); });
  expect(changes.at(-1)).toMatchObject({ complete: true, errors: {} });
  act(() => { field("Validade").props.onChangeText("0120"); field("Validade").props.onBlur(); });
  expect(field("Validade").props.accessibilityHint).toBe("O cartão está vencido.");
  act(() => { tree.unmount(); });
});

test("QRCode desenha o mesmo símbolo da web, força o nível H com ícone e avisa quando não cabe", () => {
  const { QRCode, encodeQR, qrPath } = require("../src");
  const { Path } = require("react-native-svg");
  const value = "00020126370014br.gov.bcb.pix0115pix@example.com520400005303986540510.005802BR5912Loja Exemplo6009Sao Paulo62130509PEDIDO12363047004";
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><QRCode value={value} label="Pix de R$ 10,00" /><QRCode value={value} label="Com ícone" icon={<Text>R</Text>} /><QRCode value={"a".repeat(1300)} label="Longo" level="H" /></RefyProvider>); });
  const images = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "image");
  expect(images.map((n) => n.props.accessibilityLabel)).toEqual(["Pix de R$ 10,00", "Com ícone"]);
  const paths = tree.root.findAllByType(Path).map((n) => n.props.d);
  expect(paths[0]).toBe(qrPath(encodeQR(value, "M"), 4));
  expect(paths[1]).toBe(qrPath(encodeQR(value, "H"), 4));
  expect(tree.root.findAllByType(Text).map((n) => n.props.children)).toContain("Este conteúdo é longo demais para um QR Code.");
  act(() => { tree.unmount(); });
});

test("a lógica pura do QRCode e do PaymentCardInput é cópia idêntica da web", () => {
  const { readFileSync } = require("node:fs");
  const { join } = require("node:path");
  const root = join(__dirname, "../../..");
  expect(readFileSync(join(__dirname, "../src/pure/qr.ts"), "utf8")).toBe(readFileSync(join(root, "src/lib/qr.ts"), "utf8"));
  expect(readFileSync(join(__dirname, "../src/pure/card.ts"), "utf8")).toBe(readFileSync(join(root, "src/components/PaymentCardInput/card.ts"), "utf8"));
});

test("Truncate mostra Ver mais só quando o texto passa das linhas e alterna aberto e fechado", () => {
  const { Truncate } = require("../src");
  const changes: boolean[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Truncate lines={2} onExpandedChange={(v: boolean) => changes.push(v)}>Apartamento claro com varanda, perto do metrô e da padaria da esquina.</Truncate></RefyProvider>); });
  const buttons = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  const measure = () => tree.root.findAll((n) => n.props.testID === "truncate-measure" && typeof n.props.onTextLayout === "function")[0];
  const shown = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.testID !== "truncate-measure" && typeof n.props.children === "string" && n.props.children.startsWith("Apartamento"))[0];
  expect(buttons()).toHaveLength(0);
  expect(measure().props.accessibilityElementsHidden).toBe(true);
  act(() => { measure().props.onTextLayout({ nativeEvent: { lines: [{}, {}, {}] } }); });
  expect(buttons()).toHaveLength(1);
  expect(buttons()[0].props.accessibilityState).toMatchObject({ expanded: false });
  expect(shown().props.numberOfLines).toBe(2);
  act(() => { buttons()[0].props.onClick({}); });
  expect(changes).toEqual([true]);
  expect(buttons()[0].props.accessibilityState).toMatchObject({ expanded: true });
  expect(shown().props.numberOfLines).toBeUndefined();
  expect(tree.root.findAll((n) => n.props.children === "Ver menos").length).toBeGreaterThan(0);
  act(() => { measure().props.onTextLayout({ nativeEvent: { lines: [{}] } }); });
  expect(buttons()).toHaveLength(0);
  act(() => { tree.unmount(); });
});

test("PasswordInput alterna o olho, mede a força igual à web e anuncia depois da pausa", () => {
  const { PasswordInput, passwordStrength } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  expect(passwordStrength("").level).toBe("empty");
  expect(passwordStrength("password123").level).toBe("weak");
  expect(passwordStrength("lemonade-river").level).toBe("medium");
  expect(passwordStrength("Sunny-Harbor-42!").level).toBe("strong");
  const rule = { id: "upper", label: "Uma maiúscula", test: (v: string) => /[A-Z]/.test(v) };
  expect(passwordStrength("sunny-harbor-42!-x", [rule])).toMatchObject({ level: "medium", passed: [] });
  const spy = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  jest.useFakeTimers();
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><PasswordInput label="Senha" showStrength rules={[rule]} /><PasswordInput label="Atual" /></RefyProvider>); });
  const fields = () => tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.onChangeText === "function");
  expect(fields()[0].props.secureTextEntry).toBe(true);
  expect(fields()[0].props.autoComplete).toBe("new-password");
  expect(fields()[1].props.autoComplete).toBe("current-password");
  act(() => { fields()[0].props.onChangeText("Sunny-Harbor-42!"); });
  expect(tree.root.findAll((n) => n.props.children === "Força da senha: forte").length).toBeGreaterThan(0);
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Uma maiúscula, cumprido").length).toBe(1);
  expect(spy).not.toHaveBeenCalled();
  act(() => { jest.advanceTimersByTime(900); });
  expect(spy).toHaveBeenCalledWith("Força da senha: forte. 1 de 1 requisitos cumpridos");
  const eye = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "togglebutton")[0];
  expect(eye.props.accessibilityLabel).toBe("Mostrar senha");
  act(() => { eye.props.onClick({}); });
  expect(fields()[0].props.secureTextEntry).toBe(false);
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "togglebutton")[0].props.accessibilityState).toMatchObject({ checked: true });
  act(() => { tree.unmount(); });
  jest.useRealTimers();
  spy.mockRestore();
});

test("TagsInput cria por vírgula e Enter, recusa duplicada, apaga em dois toques e usa sugestões", () => {
  const { TagsInput } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const spy = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  const changes: string[][] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><TagsInput label="Etiquetas" defaultValue={["viagem"]} suggestions={["design", "desenvolvimento"]} onChange={(v: string[]) => changes.push(v)} /></RefyProvider>); });
  const field = () => tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.onKeyPress === "function")[0];
  act(() => { field().props.onChangeText("praia, serra,"); });
  expect(changes.at(-1)).toEqual(["viagem", "praia", "serra"]);
  expect(spy).toHaveBeenLastCalledWith("praia, serra adicionada");
  act(() => { field().props.onChangeText("Praia"); });
  act(() => { field().props.onSubmitEditing(); });
  expect(tree.root.findAll((n) => n.props.children === "Praia já está na lista").length).toBeGreaterThan(0);
  expect(field().props.value).toBe("Praia");
  act(() => { field().props.onChangeText(""); });
  act(() => { field().props.onKeyPress({ nativeEvent: { key: "Backspace" } }); });
  expect(changes).toHaveLength(1);
  act(() => { field().props.onKeyPress({ nativeEvent: { key: "Backspace" } }); });
  expect(changes.at(-1)).toEqual(["viagem", "praia"]);
  expect(spy).toHaveBeenLastCalledWith("serra removida");
  const remove = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Remover viagem")[0];
  act(() => { remove.props.onClick({}); });
  expect(changes.at(-1)).toEqual(["praia"]);
  act(() => { field().props.onChangeText("des"); });
  const option = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && n.props.accessibilityHint === "Adiciona a etiqueta");
  expect(option).toHaveLength(2);
  act(() => { option[0].props.onClick({}); });
  expect(changes.at(-1)).toEqual(["praia", "design"]);
  act(() => { tree.unmount(); });
  spy.mockRestore();
});

test("TreeView abre a pasta no toque, escolhe o item e carrega filhos sob demanda", async () => {
  const { TreeView } = require("../src");
  const chosen: string[] = [];
  let tree!: ReturnType<typeof create>;
  const items = [{ id: "src", label: "src", children: [{ id: "a.ts", label: "a.ts" }] }, { id: "fotos", label: "Fotos", hasChildren: true }];
  act(() => { tree = create(<RefyProvider><TreeView label="Arquivos" items={items} onSelect={(id: string) => chosen.push(id)} loadChildren={async () => [{ id: "fotos/1.jpg", label: "1.jpg" }]} /></RefyProvider>); });
  const rows = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  expect(rows()).toHaveLength(2);
  act(() => { rows()[0].props.onClick({}); });
  expect(rows()).toHaveLength(3);
  expect(rows()[0].props.accessibilityState).toMatchObject({ expanded: true, selected: true });
  await act(async () => { rows()[2].props.onClick({}); });
  expect(rows().map((r) => r.props.accessibilityLabel)).toContain("1.jpg, nível 2, 1 de 1");
  expect(chosen).toEqual(["src", "fotos"]);
  act(() => { tree.unmount(); });
});

test("BulkActionBar some sem seleção, mostra a contagem e chama as ações", () => {
  const { BulkActionBar } = require("../src");
  const log: string[] = [];
  const bar = (count: number) => <RefyProvider><BulkActionBar count={count} total={10} actions={[{ id: "arquivar", label: "Arquivar" }]} onAction={(id: string) => log.push(id)} onClear={() => log.push("limpar")} onSelectAll={() => log.push("todos")} /></RefyProvider>;
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(bar(0)); });
  expect(tree.toJSON()).toBeNull();
  act(() => { tree.update(bar(3)); });
  const texts = tree.root.findAllByType(Text).map((n) => n.props.children).flat().join(" ");
  expect(texts).toContain("3 selecionados");
  const buttons = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  act(() => { buttons.forEach((b) => b.props.onClick({})); });
  expect(log).toEqual(["todos", "arquivar", "limpar"]);
  act(() => { tree.unmount(); });
});

test("FilterBar liga a pílula, mostra o valor no rótulo e abre a gaveta com Mostrar N resultados", () => {
  const { FilterBar } = require("../src");
  const log: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(<RefyProvider><FilterBar
      label="Filtrar estadias"
      filters={[{ id: "gratis", label: "Cancelamento grátis", active: true }, { id: "preco", label: "Preço", value: "até R$ 500", content: <Text>Faixa</Text> }, { id: "pets", label: "Aceita pets" }]}
      onToggle={(id: string) => log.push(id)}
      onClear={() => log.push("limpar")}
      onApply={() => log.push("aplicar")}
      resultCount={1280}
      moreFilters={<Text>Tudo</Text>}
    /></RefyProvider>);
  });
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  expect(byLabel("Cancelamento grátis").props.accessibilityState.selected).toBe(true);
  expect(byLabel("Aceita pets").props.accessibilityRole).toBe("togglebutton");
  expect(byLabel("Preço: até R$ 500 ▾").props.accessibilityRole).toBe("button");
  act(() => { byLabel("Aceita pets").props.onClick({}); });
  expect(log).toEqual(["pets"]);
  const more = byLabel("Mais filtros, 2 ativos");
  act(() => { more.props.onClick({}); });
  const texts = () => tree.root.findAllByType(Text).map((n) => n.props.children).flat().join(" ");
  expect(texts()).toContain("Mostrar 1.280 resultados");
  const button = (text: string) => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button").find((n) => n.findAllByType(Text).some((t) => t.props.children === text))!;
  act(() => { button("Limpar tudo").props.onClick({}); });
  act(() => { button("Mostrar 1.280 resultados").props.onClick({}); });
  expect(log).toEqual(["pets", "limpar", "aplicar"]);
  act(() => { tree.unmount(); });
});

test("Countdown lê o tempo restante por minuto, para em segundo plano e anuncia o fim uma vez", () => {
  jest.useFakeTimers({ now: new Date("2026-12-19T15:00:00Z") });
  const { Countdown, countdownDuration, countdownUnit } = require("../src");
  const { AccessibilityInfo, AppState } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  let appState: (state: string) => void = () => {};
  jest.spyOn(AppState, "addEventListener").mockImplementation((...args: unknown[]) => { appState = args[1] as (state: string) => void; return { remove: () => {} }; });
  const done: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Countdown to={Date.now() + 61_000} label="Oferta termina em" format="ms" completedLabel="Oferta encerrada" onComplete={() => done.push("fim")} /></RefyProvider>); });
  const timer = () => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "timer");
  const texts = () => tree.root.findAllByType(Text).map((n) => n.props.children);
  expect(timer().props.accessibilityLabel).toBe("Oferta termina em 1 minuto");
  expect(texts()).toContain("01:01");
  act(() => { jest.advanceTimersByTime(1000); });
  expect(texts()).toContain("01:00");
  expect(timer().props.accessibilityLabel).toBe("Oferta termina em 1 minuto");
  act(() => { jest.advanceTimersByTime(1000); });
  expect(timer().props.accessibilityLabel).toBe("Oferta termina em menos de um minuto");
  // Em segundo plano o relógio para; ao voltar, recalcula pelo relógio e não pelo número de tiques.
  act(() => { appState("background"); jest.advanceTimersByTime(10_000); });
  expect(texts()).toContain("00:59");
  act(() => { appState("active"); });
  expect(texts()).toContain("00:49");
  act(() => { jest.advanceTimersByTime(60_000); });
  expect(timer().props.accessibilityLabel).toBe("Oferta encerrada");
  expect(done).toEqual(["fim"]);
  expect(announce).toHaveBeenCalledTimes(1);
  expect(announce).toHaveBeenCalledWith("Oferta encerrada");
  expect(countdownDuration(2 * 3600 + 5 * 60 + 9)).toBe("2 horas e 5 minutos");
  expect(countdownDuration(86400 + 3600 + 60)).toBe("1 dia, 1 hora e 1 minuto");
  expect([countdownUnit("day", 1), countdownUnit("second", 0), countdownUnit("second", 2)]).toEqual(["dia", "segundo", "segundos"]);
  act(() => { tree.unmount(); });
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test("UptimeBar calcula a disponibilidade, passa de dia em dia pelo leitor de tela e encolhe para 30 dias", () => {
  const { UptimeBar } = require("../src");
  const days = Array.from({ length: 90 }, (_, i) => ({ date: new Date(2026, 11, 19 - (89 - i)), status: "operational", uptime: undefined as number | undefined, note: undefined as string | undefined }));
  days[86] = { ...days[86], status: "partial", uptime: 98.38, note: "Erros em 4% das requisições" };
  days[68] = { ...days[68], status: "maintenance" };
  days[25] = { ...days[25], status: "major", uptime: 94.5 };
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><UptimeBar label="API" status="operational" days={days} /></RefyProvider>); });
  const bar = () => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "adjustable");
  const texts = () => tree.root.findAllByType(Text).map((n) => n.props.children);
  expect(texts()).toEqual(expect.arrayContaining(["API", "99,92% de disponibilidade", "90 dias atrás", "Hoje"]));
  expect(bar().props.accessibilityLabel).toBe("API, últimos 90 dias");
  expect(bar().props.accessibilityValue.text).toBe("19 de dez. de 2026: Operacional");
  for (let i = 0; i < 3; i++) act(() => { bar().props.onAccessibilityAction({ nativeEvent: { actionName: "decrement" } }); });
  expect(bar().props.accessibilityValue.text).toBe("16 de dez. de 2026: Interrupção parcial. 98,38% de disponibilidade. Erros em 4% das requisições");
  act(() => { bar().props.onLayout({ nativeEvent: { layout: { width: 200 } } }); });
  expect(bar().props.accessibilityLabel).toBe("API, últimos 30 dias");
  expect(texts()).toContain("30 dias atrás");
  act(() => { tree.unmount(); });
});

test("VirtualList desenha poucas linhas de 10.000, usa getItemLayout, escolhe, carrega mais e rola pelo ref", () => {
  const { VirtualList } = require("../src");
  const { FlatList, AccessibilityInfo } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  const rows = Array.from({ length: 10000 }, (_, i) => ({ id: i + 1, title: `Linha ${i + 1}` }));
  const ref = { current: null as null | { scrollToIndex: (i: number, o?: object) => void } };
  const log: unknown[] = [];
  const draw = (r: { title: string }) => <Text>{r.title}</Text>;
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><VirtualList ref={ref} items={rows} getKey={(r: { id: number }) => r.id} label="Registro" itemHeight={50} height={400} renderItem={draw} /></RefyProvider>); });
  const flat = () => tree.root.findByType(FlatList);
  expect(flat().props.accessibilityLabel).toBe("Registro");
  expect(flat().props.getItemLayout(null, 7)).toEqual({ length: 50, offset: 350, index: 7 });
  const drawn = tree.root.findAllByType(Text).length;
  expect(drawn).toBeGreaterThan(0);
  expect(drawn).toBeLessThan(100);
  const scrollToIndex = jest.fn();
  (tree.root.findByType(FlatList).instance as { scrollToIndex: unknown }).scrollToIndex = scrollToIndex;
  act(() => { ref.current!.scrollToIndex(4999, { align: "center", smooth: false }); });
  expect(scrollToIndex).toHaveBeenCalledWith({ index: 4999, viewPosition: 0.5, animated: false });

  // Selecionável: botão com estado selecionado; altura variável não usa getItemLayout.
  const cities = [{ id: "a", title: "Cidade A" }, { id: "b", title: "Cidade B" }];
  act(() => { tree.update(<RefyProvider><VirtualList key="cidades" items={cities} getKey={(r: { id: string }) => r.id} label="Cidades" selectable defaultSelectedKey="a" onSelect={(_: unknown, key: string) => log.push(key)} renderItem={draw} /></RefyProvider>); });
  expect(flat().props.getItemLayout).toBeUndefined();
  const options = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  expect(options().map((o) => o.props.accessibilityState.selected)).toEqual([true, false]);
  act(() => { options()[1].props.onClick({}); });
  expect(log).toEqual(["b"]);
  expect(options().map((o) => o.props.accessibilityState.selected)).toEqual([false, true]);

  // Carregar mais: uma chamada por tamanho, anúncio ao carregar e ao terminar, para quando hasMore é false.
  const more = jest.fn();
  const page = (items: typeof rows, loading: boolean, hasMore = true) => <RefyProvider><VirtualList items={items} getKey={(r: { id: number }) => r.id} label="Registro" itemHeight={50} renderItem={draw} onEndReached={more} loading={loading} hasMore={hasMore} /></RefyProvider>;
  act(() => { tree.update(page(rows.slice(0, 40), false)); });
  act(() => { flat().props.onEndReached(); flat().props.onEndReached(); });
  expect(more).toHaveBeenCalledTimes(1);
  act(() => { tree.update(page(rows.slice(0, 40), true)); });
  expect(announce).toHaveBeenLastCalledWith("Carregando mais…");
  expect(tree.root.findAllByType(Text).map((n) => n.props.children)).toContain("Carregando mais…");
  act(() => { flat().props.onEndReached(); });
  expect(more).toHaveBeenCalledTimes(1);
  act(() => { tree.update(page(rows.slice(0, 80), false, false)); });
  expect(announce).toHaveBeenLastCalledWith("Mais 40 itens carregados");
  act(() => { flat().props.onEndReached(); });
  expect(more).toHaveBeenCalledTimes(1);

  // Vazio: mensagem padrão em português.
  act(() => { tree.update(<RefyProvider><VirtualList items={[]} label="Registro" renderItem={draw} /></RefyProvider>); });
  expect(tree.root.findAllByType(Text).map((n) => n.props.children)).toContain("Nada por aqui ainda");
  act(() => { tree.unmount(); });
});

test("Reactions anuncia contagem e quem reagiu, alterna, esconde além do max e adiciona pelo seletor", () => {
  const { Reactions, reactionUsers } = require("../src");
  const log: string[] = [];
  let tree!: ReturnType<typeof create>;
  const list = [
    { emoji: "👍", count: 1280, reacted: true, label: "joinha", users: ["Ana", "Bruno", "Clara"] },
    { emoji: "🎉", count: 2, users: ["Ana", "Bruno"] },
    { emoji: "👀", count: 1 },
  ];
  act(() => { tree = create(<RefyProvider><Reactions reactions={list} max={2} onToggle={(e: string) => log.push(`toggle ${e}`)} onAdd={(e: string) => log.push(`add ${e}`)} /></RefyProvider>); });
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const thumbs = byLabel("joinha 1.280 reações, você reagiu");
  expect(thumbs.props.accessibilityState.selected).toBe(true);
  expect(thumbs.props.accessibilityHint).toBe("Ana, Bruno e mais 1278");
  expect(byLabel("🎉 2 reações").props.accessibilityHint).toBe("Ana e Bruno");
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === "👀 1 reação")).toHaveLength(0);
  act(() => { byLabel("🎉 2 reações").props.onClick({}); });
  act(() => { byLabel("Mostrar mais 1 reação").props.onClick({}); });
  expect(byLabel("👀 1 reação")).toBeTruthy();
  act(() => { byLabel("Adicionar reação").props.onClick({}); });
  act(() => { byLabel("🚀").props.onClick({}); });
  expect(log).toEqual(["toggle 🎉", "add 🚀"]);
  expect(reactionUsers({ emoji: "x", count: 1, users: ["Ana"] })).toBe("Ana");
  act(() => { tree.unmount(); });
});

test("EmojiPicker troca de aba, busca por palavra-chave, guarda recentes e aplica o tom de pele", () => {
  const { EmojiPicker, emojiResultsText } = require("../src");
  const picked: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><EmojiPicker skinTones recentKey="teste-smoke" onSelect={(e: string) => picked.push(e)} /></RefyProvider>); });
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const tabs = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "tab");
  const tab = (label: string) => tabs().find((n) => n.props.accessibilityLabel === label)!;
  expect(tabs()).toHaveLength(8);
  expect(tab("Carinhas").props.accessibilityState.selected).toBe(true);
  act(() => { tab("Pessoas").props.onClick({}); });
  expect(tab("Pessoas").props.accessibilityState.selected).toBe(true);
  act(() => { byLabel("Médio").props.onClick({}); });
  expect(byLabel("Médio").props.accessibilityState.checked).toBe(true);
  act(() => { byLabel("thumbs up").props.onClick({}); });
  act(() => { tree.root.findByType(TextInput).props.onChangeText("celebrate"); });
  expect(tabs()).toHaveLength(0);
  expect(byLabel("party popper")).toBeTruthy();
  act(() => { byLabel("party popper").props.onClick({}); });
  expect(picked).toEqual(["👍🏽", "🎉"]);
  act(() => { tree.root.findByType(TextInput).props.onChangeText(""); });
  expect(tabs()[0].props.accessibilityLabel).toBe("Recentes");
  expect(emojiResultsText(2)).toBe("2 emoji encontrados");
  act(() => { tree.unmount(); });
});

test("a lógica pura do EmojiPicker é cópia idêntica da web", () => {
  const { readFileSync } = require("node:fs");
  const { join } = require("node:path");
  expect(readFileSync(join(__dirname, "../src/pure/emojiData.ts"), "utf8")).toBe(readFileSync(join(__dirname, "../../../src/components/EmojiPicker/emojiData.ts"), "utf8"));
});

test("Reactions com picker=\"full\" abre o EmojiPicker e adiciona pela busca", () => {
  const { Reactions } = require("../src");
  const added: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Reactions reactions={[{ emoji: "👍", count: 1 }]} picker="full" onAdd={(e: string) => added.push(e)} /></RefyProvider>); });
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  act(() => { byLabel("Adicionar reação").props.onClick({}); });
  act(() => { tree.root.findByType(TextInput).props.onChangeText("rocket"); });
  act(() => { byLabel("rocket").props.onClick({}); });
  expect(added).toEqual(["🚀"]);
  act(() => { tree.unmount(); });
});

test("CommentThread lê autor e data relativa, responde, edita, exclui com confirmação e reage", () => {
  const { CommentThread, commentRelativeTime } = require("../src");
  const log: string[] = [];
  const ana = { id: "ana", name: "Ana Souza" };
  const comments = [
    { id: "c1", author: { id: "bruno", name: "Bruno Lima" }, body: "Pode revisar?", createdAt: "2026-12-20T13:00:00Z", reactions: [{ emoji: "👍", count: 2 }],
      replies: [{ id: "c2", author: ana, body: "Claro.", createdAt: "2026-12-20T14:10:00Z", edited: true }] },
  ];
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(<RefyProvider><CommentThread comments={comments} currentUser={ana} now="2026-12-20T15:00:00Z"
      onReply={(body: string, parent: string | null) => log.push(`reply ${parent} ${body}`)}
      onEdit={(id: string, body: string) => log.push(`edit ${id} ${body}`)}
      onDelete={(id: string) => log.push(`delete ${id}`)}
      onReact={(id: string, emoji: string) => log.push(`react ${id} ${emoji}`)} /></RefyProvider>);
  });
  const headers = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "header").map((n) => n.props.accessibilityLabel);
  expect(headers()).toEqual(["Bruno Lima, há 2 horas", "Ana Souza, há 50 minutos, editado"]);
  const byText = (text: string) => tree.root.findAll((n) => n.type === Text && [].concat(n.props.children).join("") === text);
  const press = (text: string, index = 0) => {
    let node = byText(text)[index];
    while (node && !(typeof node.type === "string" && node.props.onClick)) node = node.parent!;
    act(() => { node.props.onClick({}); });
  };
  // Responder abre o campo com o nome de quem está sendo respondido.
  press("Responder");
  const fields = () => tree.root.findAllByType(TextInput);
  expect(fields()).toHaveLength(2);
  act(() => { fields()[0].props.onChangeText("Vou ver hoje"); });
  press("Responder", 2);
  expect(log).toContain("reply c1 Vou ver hoje");
  // Editar o próprio comentário.
  press("Editar");
  act(() => { fields()[0].props.onChangeText("Claro, hoje."); });
  press("Salvar");
  expect(log).toContain("edit c2 Claro, hoje.");
  press("Excluir");
  press("Excluir", 1);
  expect(log).toContain("delete c2");
  act(() => { tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "👍 2 reações").props.onClick({}); });
  expect(log).toContain("react c1 👍");
  expect(commentRelativeTime(Date.parse("2026-12-19T12:00:00Z"), Date.parse("2026-12-20T15:00:00Z"))).toBe("ontem");
  expect(commentRelativeTime(Date.parse("2026-12-20T14:59:40Z"), Date.parse("2026-12-20T15:00:00Z"))).toBe("agora mesmo");
  act(() => { tree.unmount(); });
});

test("CommentThread mostra carregando e vazio sem campo quando não há currentUser", () => {
  const { CommentThread } = require("../src");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><CommentThread comments={[]} loading /></RefyProvider>); });
  expect(tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Carregando comentários").props.accessibilityState.busy).toBe(true);
  act(() => { tree.update(<RefyProvider><CommentThread comments={[]} /></RefyProvider>); });
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "Nenhum comentário ainda")).toBe(true);
  expect(tree.root.findAllByType(TextInput)).toHaveLength(0);
  act(() => { tree.unmount(); });
});

test("CompareSlider é um ajustável com valor falado, anda pelas ações e recorta a camada depois na divisória", () => {
  const { CompareSlider, positionAt, compareValueText } = require("../src");
  const log: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><CompareSlider before={<Text>A</Text>} after={<Text>B</Text>} aspectRatio={4 / 3} defaultPosition={60} onPositionChange={(p: number) => log.push(p)} /></RefyProvider>); });
  const slider = () => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "adjustable");
  expect(slider().props.accessibilityLabel).toBe("Antes e depois");
  expect(slider().props.accessibilityValue).toEqual({ min: 0, max: 100, now: 60, text: "Antes 60%, Depois 40%" });
  act(() => { tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.onLayout === "function")[0].props.onLayout({ nativeEvent: { layout: { width: 400, height: 300 } } }); });
  const clip = tree.root.findAll((n) => typeof n.type === "string" && n.props.style?.overflow === "hidden" && n.props.style?.position === "absolute")[0];
  expect(clip.props.style.left).toBe(240);
  act(() => { slider().props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
  expect(slider().props.accessibilityValue.now).toBe(65);
  act(() => { slider().props.onAccessibilityAction({ nativeEvent: { actionName: "decrement" } }); });
  act(() => { slider().props.onAccessibilityAction({ nativeEvent: { actionName: "decrement" } }); });
  expect(log).toEqual([65, 60, 55]);
  expect(positionAt(100, 400)).toBe(25);
  expect(positionAt(-20, 400)).toBe(0);
  expect(compareValueText("Original", 30.4, "Editada")).toBe("Original 30%, Editada 70%");
  act(() => { tree.unmount(); });
});

test("VariantPicker mostra a escolha no título, lê esgotado e só escolhe a esgotada com allowUnavailable", () => {
  const { VariantPicker } = require("../src");
  const picked: string[] = [];
  const options = [
    { value: "navy", label: "Azul-marinho", color: "#1f2a44" },
    { value: "terra", label: "Terracota", color: "#c56a4a", unavailable: true },
    { value: "mostarda", label: "Mostarda", color: "#d9a520", hint: "Só 2 no estoque" },
  ];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><VariantPicker label="Cor" type="swatch" options={options} defaultValue="navy" onChange={(v: string) => picked.push(v)} /></RefyProvider>); });
  const radios = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "radio");
  const text = () => tree.root.findAllByType(Text).map((n) => [].concat(n.props.children).filter((c) => typeof c === "string").join("")).join("|");
  expect(tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "radiogroup").props.accessibilityLabel).toBe("Cor");
  expect(radios().map((r) => r.props.accessibilityLabel)).toEqual(["Azul-marinho", "Terracota, esgotado", "Mostarda, Só 2 no estoque"]);
  expect(radios()[0].props.accessibilityState).toEqual({ checked: true, disabled: false });
  expect(radios()[1].props.accessibilityState.disabled).toBe(true);
  expect(text()).toContain(": Azul-marinho");
  act(() => { radios()[2].props.onClick({}); });
  expect(picked).toEqual(["mostarda"]);
  expect(text()).toContain(": Mostarda");
  act(() => { tree.update(<RefyProvider><VariantPicker label="Tamanho" options={[{ value: "g", label: "G", unavailable: true }]} allowUnavailable onChange={(v: string) => picked.push(v)} /></RefyProvider>); });
  expect(radios()[0].props.accessibilityState.disabled).toBe(false);
  act(() => { radios()[0].props.onClick({}); });
  expect(picked).toEqual(["mostarda", "g"]);
  act(() => { tree.unmount(); });
});

test("BottomNav lê aviso no rótulo, marca a aba atual, troca no toque, põe a ação no meio e soma a área segura", () => {
  const { BottomNav } = require("../src");
  const picked: string[] = [];
  const created: number[] = [];
  const items = [
    { id: "inicio", label: "Início", icon: null },
    { id: "busca", label: "Busca", icon: null },
    { id: "mensagens", label: "Mensagens", icon: null, badge: 120 },
    { id: "perfil", label: "Perfil", icon: null, badge: true },
  ];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><BottomNav items={items} defaultValue="inicio" bottomInset={34} onSelect={(id: string) => picked.push(id)} action={{ label: "Nova publicação", icon: null, onSelect: () => created.push(1) }} /></RefyProvider>); });
  const bar = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "tabbar");
  expect(bar.props.accessibilityLabel).toBe("Principal");
  expect([].concat(bar.props.style).flat().find((s: { paddingBottom?: number } | null) => s && s.paddingBottom !== undefined)).toMatchObject({ paddingBottom: 34 });
  const tabs = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "tab");
  expect(tabs().map((tab) => tab.props.accessibilityLabel)).toEqual(["Início", "Busca", "Mensagens, 120 novidades", "Perfil, novidade"]);
  expect(tabs()[0].props.accessibilityState).toEqual({ selected: true, disabled: false });
  const texts = tree.root.findAllByType(Text).map((n) => n.props.children);
  expect(texts).toContain("99+");
  // A ação fica entre as duas metades: Início, Busca, ação, Mensagens, Perfil.
  const order = tree.root.findAll((n) => typeof n.type === "string" && (n.props.accessibilityRole === "tab" || n.props.accessibilityRole === "button")).map((n) => n.props.accessibilityLabel);
  expect(order[2]).toBe("Nova publicação");
  act(() => { tabs()[2].props.onClick({}); });
  expect(picked).toEqual(["mensagens"]);
  expect(tabs()[2].props.accessibilityState.selected).toBe(true);
  expect(tabs()[0].props.accessibilityState.selected).toBe(false);
  act(() => { tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Nova publicação").props.onClick({}); });
  expect(created).toEqual([1]);
  act(() => { tree.unmount(); });
});

test("DataGrid com resizableColumns muda a largura pela alça, com os limites e o passo da web", () => {
  const { DataGrid } = require("../src");
  const log: [string, number][] = [];
  let tree!: ReturnType<typeof create>;
  const flat = (style: unknown) => require("react-native").StyleSheet.flatten(style);
  const columns = [{ key: "name", header: "Nome", width: 140 }, { key: "price", header: "Preço", type: "number", sortable: true }];
  act(() => { tree = create(<RefyProvider><DataGrid label="Estoque" getRowId={(r: { id: string }) => r.id} resizableColumns onColumnResize={(key: string, width: number) => log.push([key, width])} columns={columns} rows={[{ id: "1", name: "Mesa", price: 10 }]} /></RefyProvider>); });
  const handle = (header: string) => hosts(tree, (p) => p.accessibilityLabel === `Redimensionar ${header}`)[0];
  expect(handle("Nome").props.accessibilityRole).toBe("adjustable");
  expect(handle("Nome").props.accessibilityValue).toMatchObject({ min: 64, max: 1200, now: 140 });
  act(() => { handle("Nome").props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
  act(() => { handle("Preço").props.onAccessibilityAction({ nativeEvent: { actionName: "decrement" } }); });
  expect(log).toEqual([["name", 156], ["price", 104]]);
  expect(handle("Nome").props.accessibilityValue.now).toBe(156);
  expect(tree.root.findAll((n) => typeof n.type === "string" && flat(n.props.style)?.width === 156).length).toBeGreaterThan(1);
  for (let i = 0; i < 5; i++) act(() => { handle("Preço").props.onAccessibilityAction({ nativeEvent: { actionName: "decrement" } }); });
  expect(log.at(-1)).toEqual(["price", 64]);
  act(() => { tree.update(<RefyProvider><DataGrid label="Estoque" getRowId={(r: { id: string }) => r.id} columns={columns} rows={[]} /></RefyProvider>); });
  expect(hosts(tree, (p) => String(p.accessibilityLabel).startsWith("Redimensionar"))).toHaveLength(0);
  act(() => { tree.unmount(); });
});

test("DataGrid com primeira coluna fixa não deixa a alça passar da grade", () => {
  const { DataGrid } = require("../src");
  const log: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><DataGrid label="Estoque" testID="grade" stickyFirstColumn resizableColumns getRowId={(r: { id: string }) => r.id} onColumnResize={(_: string, w: number) => log.push(w)} columns={[{ key: "constructor", header: "Nome", width: 140 }, { key: "b", header: "B" }]} rows={[{ id: "1", constructor: "Mesa", b: "x" }]} /></RefyProvider>); });
  const grid = tree.root.find((n) => typeof n.type === "string" && n.props.testID === "grade");
  act(() => { grid.props.onLayout({ nativeEvent: { layout: { width: 320, height: 200, x: 0, y: 0 } } }); });
  const handle = () => hosts(tree, (p) => p.accessibilityLabel === "Redimensionar Nome")[0];
  act(() => { handle().props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
  expect(log).toEqual([156]);
  for (let i = 0; i < 20; i++) act(() => { handle().props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
  expect(log.at(-1)).toBe(256);
  act(() => { grid.props.onLayout({ nativeEvent: { layout: { width: 240, height: 200, x: 0, y: 0 } } }); });
  expect(handle().props.accessibilityValue.now).toBe(176);
  act(() => { tree.unmount(); });
  // Sem redimensionar à mão: column.width maior que a grade também cabe.
  act(() => { tree = create(<RefyProvider><DataGrid label="Estoque" testID="grade" stickyFirstColumn resizableColumns getRowId={(r: { id: string }) => r.id} columns={[{ key: "a", header: "Nome", width: 256 }, { key: "b", header: "B" }]} rows={[{ id: "1", a: "Mesa", b: "x" }]} /></RefyProvider>); });
  act(() => { tree.root.find((n) => typeof n.type === "string" && n.props.testID === "grade").props.onLayout({ nativeEvent: { layout: { width: 240, height: 200, x: 0, y: 0 } } }); });
  expect(handle().props.accessibilityValue.now).toBe(176);
  act(() => { tree.unmount(); });
});

test("DataGrid edita no toque com campo, valida e anuncia o erro, alterna caixa, escolhe opção na folha, respeita somente leitura e a lógica é cópia idêntica da web", () => {
  const { DataGrid } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const { readFileSync } = require("node:fs");
  const { join } = require("node:path");
  expect(readFileSync(join(__dirname, "../src/pure/gridValues.ts"), "utf8")).toBe(readFileSync(join(__dirname, "../../../src/components/DataGrid/gridValues.ts"), "utf8"));
  const spy = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  type Row = { id: string; name: string; price: number | null; kind: string | null; active: boolean; sku: string };
  const rows: Row[] = [
    { id: "a", name: "Luminária", price: 49.9, kind: "luz", active: true, sku: "LMP-1" },
    { id: "b", name: "Estante", price: 189, kind: "movel", active: false, sku: "SHF-2" },
  ];
  const columns = [
    { key: "name", header: "Produto", required: true },
    { key: "price", header: "Preço", type: "number", format: { style: "currency", currency: "BRL" }, validate: (v: unknown) => (typeof v === "number" && v < 0 ? "Preço negativo." : undefined) },
    { key: "kind", header: "Categoria", type: "select", options: [{ value: "luz", label: "Iluminação" }, { value: "movel", label: "Móveis" }] },
    { key: "active", header: "Ativo", type: "checkbox" },
    { key: "sku", header: "SKU", readOnly: true },
  ];
  const changes: unknown[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><DataGrid label="Estoque" columns={columns} rows={rows} getRowId={(row: Row) => row.id} onRowsChange={(_next: Row[], list: unknown[]) => changes.push(...list)} /></RefyProvider>); });
  const plain = (s: string) => s.replace(/\s/g, " ");
  const press = (node: { props: Record<string, (...args: unknown[]) => unknown> }) => act(() => { node.props.onClick ? node.props.onClick({}) : node.props.onPress(); });
  const byLabel = (start: string) => tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.accessibilityLabel === "string" && plain(n.props.accessibilityLabel).startsWith(start));
  expect(byLabel("Preço, linha 1: R$ 49,90")).toHaveLength(1);
  // Toque abre um campo na célula; valor inválido fica no campo com o erro anunciado.
  press(byLabel("Preço, linha 2: R$ 189,00")[0]);
  const input = () => tree.root.findAllByType(TextInput).find((n) => n.props.accessibilityLabel === "Preço, linha 2")!;
  expect(input().props.value).toBe("189");
  act(() => { input().props.onChangeText("-5"); });
  act(() => { input().props.onSubmitEditing(); });
  expect(spy).toHaveBeenLastCalledWith("Preço: Preço negativo.");
  expect(input().props.accessibilityHint).toBe("Preço negativo.");
  act(() => { input().props.onChangeText("abc"); });
  act(() => { input().props.onSubmitEditing(); });
  expect(spy).toHaveBeenLastCalledWith("Preço: Digite um número.");
  act(() => { input().props.onChangeText("1.234,5"); });
  act(() => { input().props.onSubmitEditing(); });
  expect(changes).toEqual([{ rowId: "b", columnKey: "price", value: 1234.5, previous: 189 }]);
  expect(byLabel("Preço, linha 2: R$ 1.234,50")).toHaveLength(1);
  // Caixa alterna no toque e lê o estado.
  const box = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "checkbox" && plain(String(n.props.accessibilityLabel)).startsWith("Ativo, linha 2"))[0];
  expect(box.props.accessibilityState.checked).toBe(false);
  press(box);
  expect(changes[1]).toEqual({ rowId: "b", columnKey: "active", value: true, previous: false });
  // Opção: a folha lista rádios e escolher fecha.
  press(byLabel("Categoria, linha 1")[0]);
  const radios = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "radio");
  expect(radios.map((n) => n.props.accessibilityLabel)).toEqual(["Iluminação", "Móveis"]);
  expect(radios[0].props.accessibilityState).toEqual({ checked: true });
  press(radios[1]);
  expect(changes[2]).toEqual({ rowId: "a", columnKey: "kind", value: "movel", previous: "luz" });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "radio")).toHaveLength(0);
  // Somente leitura não abre nada.
  const sku = byLabel("SKU, linha 1: LMP-1")[0];
  expect(sku.props.accessibilityState).toMatchObject({ disabled: true });
  expect(sku.props.accessibilityHint).toBe("Somente leitura");
  act(() => { tree.unmount(); });
  spy.mockRestore();
});

test("PropertyPicker lê propriedade e valor, abre a folha com busca, escolhe e anuncia, etiquetas várias e prioridade padrão", () => {
  const { PropertyPicker } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const spy = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  const properties = [
    { id: "status", type: "status", label: "Status", options: [{ value: "todo", label: "A fazer", tone: "info" }, { value: "doing", label: "Em andamento", tone: "warn" }] },
    { id: "priority", type: "priority", label: "Prioridade" },
    { id: "owner", type: "assignee", label: "Responsável", options: [{ value: "ana", label: "Ana Lima", keywords: "ana@exemplo.com" }, { value: "rui", label: "Rui Costa" }] },
    { id: "tags", type: "label", label: "Etiquetas", options: [{ value: "bug", label: "Bug", tone: "critical" }, { value: "doc", label: "Documentação" }] },
  ];
  const seen: [Record<string, unknown>, string][] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><PropertyPicker properties={properties} defaultValue={{ status: "todo", tags: ["bug"] }} onChange={(v: Record<string, unknown>, id: string) => seen.push([v, id])} /></RefyProvider>); });
  const button = (name: string) => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && n.props.accessibilityLabel === name)[0];
  expect(button("Status: A fazer")).toBeTruthy();
  expect(button("Prioridade: Sem prioridade")).toBeTruthy();
  expect(button("Responsável: Sem responsável")).toBeTruthy();
  expect(button("Etiquetas: Bug")).toBeTruthy();
  const press = (node: { props: Record<string, (...args: unknown[]) => unknown> }) => act(() => { node.props.onClick ? node.props.onClick({}) : node.props.onPress(); });
  const options = (role: string) => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === role && typeof n.props.accessibilityLabel === "string");
  // Prioridade sem opções: os cinco níveis em português.
  press(button("Prioridade: Sem prioridade"));
  expect(options("radio").map((n) => n.props.accessibilityLabel)).toEqual(["Urgente", "Alta", "Média", "Baixa", "Sem prioridade"]);
  press(options("radio")[1]);
  expect(seen.at(-1)).toEqual([{ status: "todo", tags: ["bug"], priority: "high" }, "priority"]);
  expect(spy).toHaveBeenLastCalledWith("Prioridade: Alta");
  expect(button("Prioridade: Alta")).toBeTruthy();
  // Responsável: a busca filtra por palavras extras.
  press(button("Responsável: Sem responsável"));
  const search = tree.root.findAllByType(TextInput).find((n) => n.props.accessibilityLabel === "Buscar Responsável")!;
  act(() => { search.props.onChangeText("ana@"); });
  expect(options("radio").map((n) => n.props.accessibilityLabel)).toEqual(["Ana Lima"]);
  press(options("radio")[0]);
  expect(button("Responsável: Ana Lima")).toBeTruthy();
  // Etiquetas: caixas, várias, a folha fica aberta.
  press(button("Etiquetas: Bug"));
  const boxes = () => options("checkbox");
  expect(boxes().map((n) => n.props.accessibilityState.checked)).toEqual([true, false]);
  press(boxes()[1]);
  expect(boxes().map((n) => n.props.accessibilityState.checked)).toEqual([true, true]);
  expect(seen.at(-1)![0].tags).toEqual(["bug", "doc"]);
  expect(spy).toHaveBeenLastCalledWith("Etiquetas: Bug, Documentação");
  act(() => { tree.unmount(); });
  spy.mockRestore();
});

test("GuestPicker resume no botão, abre as linhas com NumberInput, inclui um adulto junto e as regras são cópia idêntica da web", () => {
  const { GuestPicker, guestSummary } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const { readFileSync } = require("node:fs");
  const { join } = require("node:path");
  expect(readFileSync(join(__dirname, "../src/pure/guests.ts"), "utf8")).toBe(readFileSync(join(__dirname, "../../../src/components/GuestPicker/guests.ts"), "utf8"));
  expect(guestSummary({ adults: 2, children: 1, pets: 1 })).toBe("2 adultos, 1 criança, 1 pet");
  expect(guestSummary({ adults: 0 }, [{ id: "adults", min: 0 }])).toBe("Adicionar hóspedes");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  const changes: object[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><GuestPicker categories={[{ id: "adults", min: 0 }, "children", "infants", "pets"]} maxTotal={3} onChange={(v: object) => changes.push(v)} /></RefyProvider>); });
  const trigger = () => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && String(n.props.accessibilityLabel).startsWith("Hóspedes"));
  expect(trigger().props.accessibilityLabel).toBe("Hóspedes, Adicionar hóspedes");
  expect(trigger().props.accessibilityState).toMatchObject({ expanded: false });
  act(() => { trigger().props.onClick({}); });
  expect(trigger().props.accessibilityState).toMatchObject({ expanded: true });
  const field = (name: string) => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "adjustable" && String(n.props.accessibilityLabel).startsWith(name))[0];
  expect(field("Bebês").props.accessibilityLabel).toBe("Bebês, Menos de 2 anos");
  act(() => { field("Bebês").props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
  expect(changes.at(-1)).toEqual({ adults: 1, children: 0, infants: 1, pets: 0 });
  expect(announce).toHaveBeenCalledWith("Um adulto foi incluído: crianças, bebês e pets vão com um adulto.");
  expect(field("Adultos").props.accessibilityValue).toMatchObject({ min: 1, now: 1 });
  act(() => { field("Crianças").props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
  act(() => { field("Crianças").props.onAccessibilityAction({ nativeEvent: { actionName: "increment" } }); });
  expect(changes.at(-1)).toEqual({ adults: 1, children: 2, infants: 1, pets: 0 });
  expect(announce).toHaveBeenLastCalledWith("Até 3 hóspedes.");
  // No limite total, adultos e crianças param; bebês não contam.
  expect(field("Crianças").props.accessibilityValue).toMatchObject({ max: 2 });
  expect(field("Bebês").props.accessibilityValue).toMatchObject({ max: 5 });
  expect(trigger().props.accessibilityLabel).toBe("Hóspedes, 1 adulto, 2 crianças, 1 bebê");
  act(() => { tree.unmount(); });
  announce.mockRestore();
});

test("WeekCalendar posiciona e divide eventos sobrepostos, move pelas ações do leitor de tela e pela barra de mover, e as contas são cópia idêntica da web", () => {
  const { WeekCalendar } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const { readFileSync } = require("node:fs");
  const { join } = require("node:path");
  expect(readFileSync(join(__dirname, "../src/pure/weekMath.ts"), "utf8")).toBe(readFileSync(join(__dirname, "../../../src/components/WeekCalendar/weekMath.ts"), "utf8"));
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  const events = [
    { id: "a", title: "Entrevista", start: "2027-01-13T10:00", end: "2027-01-13T11:00" },
    { id: "b", title: "Planejamento", start: "2027-01-13T10:30", end: "2027-01-13T12:00", detail: "Sala 2" },
    { id: "c", title: "Publicação", start: "2027-01-14T15:00", end: "2027-01-14T16:00", locked: true },
  ];
  const changes: [string, string, string][] = [];
  const slots: string[] = [];
  const selected: string[] = [];
  const iso = (d: Date) => `${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, "0")}`;
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(<RefyProvider><WeekCalendar events={events} weekStart="2027-01-11" now="2027-01-13T10:40" startHour={8} endHour={18}
      onEventChange={(e: { id: string }, c: { start: Date; end: Date }) => changes.push([e.id, iso(c.start), iso(c.end)])}
      onEventSelect={(e: { id: string }) => selected.push(e.id)}
      onSlotSelect={(s: { start: Date }) => slots.push(iso(s.start))} /></RefyProvider>);
  });
  const event = (title: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && String(n.props.accessibilityLabel).startsWith(`${title},`));
  const pressable = (title: string) => tree.root.findAll((n) => typeof n.props.onLongPress === "function" && String(n.props.accessibilityLabel).startsWith(`${title},`))[0];
  const plain = (s: string) => s.replace(/\s/g, " ");
  expect(plain(event("Planejamento").props.accessibilityLabel)).toMatch(/^Planejamento, 10:30 – 12:00, Sala 2, quarta-feira, 13 de janeiro$/);
  expect(plain(event("Publicação").props.accessibilityLabel)).toMatch(/, travado$/);
  expect(event("Publicação").props.accessibilityActions).toBeUndefined();
  // Sobrepostos: cada um com metade da coluna, lado a lado.
  const box = (title: string) => [].concat(event(title).props.style).flat().find((s: { left?: number } | null) => s && s.left !== undefined) as unknown as { left: number; width: number; top: number };
  expect(box("Entrevista").width).toBe(box("Planejamento").width);
  expect(box("Planejamento").left).toBeGreaterThan(box("Entrevista").left);
  expect(box("Entrevista").top).toBe(2 * 48 + 1);
  // Ações do leitor de tela: mais tarde (15 min) e próximo dia confirmam na hora e anunciam.
  act(() => { event("Entrevista").props.onAccessibilityAction({ nativeEvent: { actionName: "later" } }); });
  expect(changes).toEqual([["a", "13 10:15", "13 11:15"]]);
  expect(plain(announce.mock.calls.at(-1)![0] as string)).toBe("Entrevista foi para quarta-feira, 13 de janeiro, 10:15 – 11:15.");
  // Barra de mover: segurar abre, os botões mudam a prévia, Confirmar entrega.
  act(() => { pressable("Planejamento").props.onLongPress(); });
  const bar = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && n.props.accessibilityLabel === label);
  act(() => { bar("Próximo dia").props.onClick({}); });
  act(() => { bar("Terminar mais tarde").props.onClick({}); });
  act(() => { bar("Confirmar").props.onClick({}); });
  expect(changes.at(-1)).toEqual(["b", "14 10:30", "14 12:15"]);
  // Cancelar devolve sem chamar onEventChange.
  act(() => { pressable("Planejamento").props.onLongPress(); });
  act(() => { bar("Mais cedo").props.onClick({}); });
  act(() => { bar("Cancelar").props.onClick({}); });
  expect(changes).toHaveLength(2);
  expect(announce).toHaveBeenLastCalledWith("Mudança em Planejamento cancelada.");
  act(() => { event("Entrevista").props.onClick({}); });
  expect(selected).toEqual(["a"]);
  const slot = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && /^segunda-feira, 11 de janeiro, 0?9:00$/.test(plain(String(n.props.accessibilityLabel))));
  act(() => { slot.props.onClick({}); });
  expect(slots).toEqual(["11 9:00"]);
  act(() => { tree.unmount(); });
  announce.mockRestore();
});

test("DeliveryTracker marca a etapa atual, lê hora e distância, anuncia cada mudança uma vez e tira o entregador ao entregar", () => {
  const { DeliveryTracker, deliveryDistanceKm, deliveryDistanceText } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  expect(deliveryDistanceText(deliveryDistanceKm([-46.6532, -23.5611], [-46.6468, -23.5652]))).toBe("800 m");
  expect(deliveryDistanceText(1.26)).toBe("1,3 km");
  expect(deliveryDistanceText(0.97)).toBe("1 km");
  const spy = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  const at = (time: string) => `2027-03-12T${time}:00-03:00`;
  const stages = [
    { id: "placed", time: at("19:02") },
    { id: "preparing", time: at("19:06") },
    { id: "out-for-delivery", time: at("19:24") },
    { id: "arriving" },
    { id: "delivered" },
  ];
  const map = { courier: [-46.6532, -23.5611], destination: [-46.6468, -23.5652], route: [[-46.6588, -23.5614], [-46.6532, -23.5611], [-46.6468, -23.5652]], courierLabel: "Sam", destinationLabel: "Rua das Flores, 12" };
  const eta = { from: at("19:40"), to: at("19:50") };
  const picked: string[] = [];
  const view = (props: Record<string, unknown>) => <RefyProvider><DeliveryTracker stages={stages} eta={eta} map={map} timeZone="America/Sao_Paulo" onMarkerSelect={(kind: string) => picked.push(kind)} {...props} /></RefyProvider>;
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(view({ current: "out-for-delivery" })); });
  const byLabel = (label: string) => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const texts = () => tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.children === "string").map((n) => n.props.children);
  expect(texts()).toContain("Chega entre 19:40 e 19:50");
  expect(byLabel("Saiu para entrega, etapa atual, 19:24")[0].props.accessibilityState).toMatchObject({ selected: true });
  expect(byLabel("Pedido feito, concluída, 19:02")).toHaveLength(1);
  expect(byLabel("Chegando, ainda não começou")).toHaveLength(1);
  // O mapa só desenha depois de medir; a frase em texto vale desde o início.
  expect(texts()).toContain("Sam está a 800 m de Rua das Flores, 12.");
  const mapBox = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Mapa da entrega. Sam está a 800 m de Rua das Flores, 12.")[0];
  act(() => { mapBox.props.onLayout({ nativeEvent: { layout: { width: 320, height: 200 } } }); });
  const courier = tree.root.findAll((n) => n.props.accessibilityRole === "button" && n.props.accessibilityLabel === "Sam, a 800 m do destino" && typeof n.props.onPress === "function")[0];
  act(() => { courier.props.onPress(); });
  expect(picked).toEqual(["courier"]);
  expect(spy).not.toHaveBeenCalled();
  act(() => { tree.update(view({ current: "arriving" })); });
  expect(spy).toHaveBeenCalledTimes(1);
  expect(spy).toHaveBeenLastCalledWith("Chegando. Chega entre 19:40 e 19:50");
  act(() => { tree.update(view({ current: "arriving" })); });
  expect(spy).toHaveBeenCalledTimes(1);
  act(() => { tree.update(view({ current: "arriving", status: "delayed", eta: { from: at("19:55"), to: at("20:10") } })); });
  expect(spy).toHaveBeenLastCalledWith("Chegando. Agora chega entre 19:55 e 20:10");
  act(() => { tree.update(view({ current: "delivered", status: "delivered", stages: stages.map((stage, i) => ({ id: stage.id, time: at(["19:02", "19:06", "19:24", "19:38", "19:47"][i]) })) })); });
  expect(spy).toHaveBeenLastCalledWith("Entregue às 19:47");
  expect(spy).toHaveBeenCalledTimes(3);
  expect(tree.root.findAll((n) => n.props.accessibilityRole === "button" && String(n.props.accessibilityLabel).startsWith("Sam,"))).toHaveLength(0);
  expect(byLabel("Entregue, concluída, 19:47")[0].props.accessibilityState).toMatchObject({ selected: true });
  act(() => { tree.update(view({ current: "preparing", status: "cancelled" })); });
  expect(spy).toHaveBeenLastCalledWith("Este pedido foi cancelado");
  expect(byLabel("Saiu para entrega, não alcançada, 19:24")).toHaveLength(1);
  act(() => { tree.unmount(); });
  spy.mockRestore();
});

test("DeliveryTracker desenha ruas e áreas sob a rota sem mudar o enquadramento", () => {
  const { DeliveryTracker } = require("../src");
  const stages = [{ id: "placed" }, { id: "out-for-delivery" }, { id: "delivered" }];
  const base = { courier: [-46.6532, -23.5611], destination: [-46.6468, -23.5652], route: [[-46.6588, -23.5614], [-46.6532, -23.5611], [-46.6468, -23.5652]] };
  const streets = [[[-46.67, -23.5611], [-46.64, -23.5611]], [[-46.6532, -23.57], [-46.6532, -23.55]]];
  // Contorno no sentido anti-horário: pelo geoPath ele pintaria o mundo inteiro.
  const areas = [{ kind: "park", shape: [[-46.656, -23.564], [-46.652, -23.564], [-46.652, -23.562], [-46.656, -23.562]] }];
  const draw = (map: Record<string, unknown>) => {
    let tree!: ReturnType<typeof create>;
    act(() => { tree = create(<RefyProvider><DeliveryTracker stages={stages} current="out-for-delivery" map={map} /></RefyProvider>); });
    const box = tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.onLayout === "function" && String(n.props.accessibilityLabel).startsWith("Mapa da entrega"))[0];
    act(() => { box.props.onLayout({ nativeEvent: { layout: { width: 320, height: 200 } } }); });
    const paths = tree.root.findAll((n) => typeof n.props.d === "string" && n.props.d.length > 0 && typeof n.type !== "string" && n.props.propList === undefined).map((n) => n.props as { d: string; fill?: string; strokeDasharray?: string });
    const destination = tree.root.findAll((n) => n.props.accessibilityRole === "button" && typeof n.props.onPress === "function" && String(n.props.accessibilityLabel).startsWith("Destino"))[0].props.style;
    act(() => { tree.unmount(); });
    return { paths, destination };
  };
  const plain = draw(base);
  const full = draw({ ...base, streets, areas });
  expect(plain.paths).toHaveLength(1);
  expect(full.paths).toHaveLength(4);
  // A área vem primeiro, depois as ruas, e a rota fica por cima.
  expect(full.paths[0].d.endsWith("Z")).toBe(true);
  expect(full.paths[0].fill).not.toBe("none");
  expect(full.paths[3].strokeDasharray).toBe("6 5");
  const box = full.paths[0].d.slice(1, -1).split("L").map((pair) => pair.split(",").map(Number));
  for (const [x, y] of box) { expect(x).toBeGreaterThan(0); expect(x).toBeLessThan(320); expect(y).toBeGreaterThan(0); expect(y).toBeLessThan(200); }
  expect(full.destination).toEqual(plain.destination);
});

test("InstallmentPicker calcula pela tabela Price, lê a opção inteira, marca no toque e o cálculo é cópia idêntica da web", () => {
  const { InstallmentPicker, computeInstallments } = require("../src");
  const { readFileSync } = require("node:fs");
  const { join } = require("node:path");
  expect(readFileSync(join(__dirname, "../src/pure/installments.ts"), "utf8")).toBe(readFileSync(join(__dirname, "../../../src/components/InstallmentPicker/installments.ts"), "utf8"));
  expect(computeInstallments({ amount: 499, monthlyRate: 0.0199, interestFreeUpTo: 6 })[11]).toEqual({ count: 12, amount: 47.16, total: 565.92, rate: 0.0199 });
  const picked: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><InstallmentPicker amount={499} monthlyRate={0.0199} interestFreeUpTo={6} maxInstallments={8} defaultValue={1} onChange={(n: number) => picked.push(n)} /></RefyProvider>); });
  const group = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "radiogroup");
  expect(group.props.accessibilityLabel).toBe("Parcelamento");
  const radios = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "radio");
  expect(radios()).toHaveLength(8);
  const plain = (s: string) => s.replace(/\s/g, " ");
  expect(plain(radios()[5].props.accessibilityLabel)).toBe("6x de R$ 83,16, sem juros, Total R$ 499,00, 1ª parcela R$ 83,20");
  expect(plain(radios()[7].props.accessibilityLabel)).toBe("8x de R$ 68,09, com juros, 1,99% ao mês, Total R$ 544,72");
  expect(radios()[0].props.accessibilityState).toEqual({ checked: true, disabled: false });
  act(() => { radios()[6].props.onClick({}); });
  expect(picked).toEqual([7]);
  expect(radios()[6].props.accessibilityState.checked).toBe(true);
  expect(radios()[0].props.accessibilityState.checked).toBe(false);
  act(() => { tree.unmount(); });
  act(() => { tree = create(<RefyProvider><InstallmentPicker variant="compact" amount={499} defaultValue={2} /></RefyProvider>); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "radio")).toHaveLength(0);
  expect(tree.root.findAllByType(Text).map((n) => plain(String(n.props.children)))).toContain("2x de R$ 249,50 · sem juros · Total R$ 499,00");
  act(() => { tree.unmount(); });
});

test("MiniPlayer mostra a faixa, alterna tocar e pausar, chama anterior, próxima e abrir, anuncia a faixa nova e sobe acima do BottomNav", () => {
  const { MiniPlayer } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  const calls: string[] = [];
  const track = { id: "a", title: "Quatro tons", artist: "Teste de som", duration: 200 };
  const props = { onPrevious: () => calls.push("prev"), onNext: () => calls.push("next"), onExpand: () => calls.push("expand"), onPlayingChange: (p: boolean) => calls.push(p ? "play" : "pause") };
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><MiniPlayer track={track} currentTime={50} aboveBottomNav bottomInset={34} {...props} /></RefyProvider>); });
  expect(announce).not.toHaveBeenCalled();
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const bar = byLabel("Player");
  expect([].concat(bar.props.style).flat().find((s: { bottom?: number } | null) => s && s.bottom !== undefined)).toMatchObject({ position: "absolute", bottom: 64 + 34 });
  expect(byLabel("Posição da reprodução").props.accessibilityValue).toMatchObject({ now: 50, max: 200, text: "0:50 de 3:20" });
  act(() => { byLabel("Tocar Quatro tons").props.onClick({}); });
  act(() => { byLabel("Pausar Quatro tons").props.onClick({}); });
  act(() => { byLabel("Faixa anterior").props.onClick({}); });
  act(() => { byLabel("Próxima faixa").props.onClick({}); });
  act(() => { byLabel("Abrir player: Quatro tons").props.onClick({}); });
  expect(calls).toEqual(["play", "pause", "prev", "next", "expand"]);
  act(() => { tree.update(<RefyProvider><MiniPlayer track={{ id: "b", title: "Planalto", artist: "Gravações de campo" }} {...props} /></RefyProvider>); });
  expect(announce).toHaveBeenCalledWith("Tocando agora: Planalto, Gravações de campo");
  // Sem onPrevious/onNext/onExpand, só o botão de tocar.
  act(() => { tree.update(<RefyProvider><MiniPlayer track={track} /></RefyProvider>); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button").map((n) => n.props.accessibilityLabel)).toEqual(["Tocar Quatro tons"]);
  act(() => { tree.unmount(); });
});

test("PresenceAvatars lê nome e estado, pinta o anel pela cor do id, o +N abre a lista; PresenceCursors fica fora do toque e do leitor", () => {
  const { PresenceAvatars, PresenceCursors, presenceColorIndex } = require("../src");
  const people = [
    { id: "ana", name: "Ana Souza" },
    { id: "bruno", name: "Bruno Lima" },
    { id: "clara", name: "Clara Mendes", status: "away" },
    { id: "diego", name: "Diego Alves", color: "var(--critical)" },
    { id: "elena", name: "Elena Rocha", status: "away" },
  ];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><PresenceAvatars people={people} max={3} /></RefyProvider>); });
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  expect(byLabel("5 pessoas vendo").props.role).toBe("group");
  expect(byLabel("Ana Souza, ativo")).toBeTruthy();
  expect(byLabel("Clara Mendes, ausente")).toBeTruthy();
  // Mesma conta da web: o mesmo id cai sempre no mesmo lugar da paleta.
  expect(presenceColorIndex("ana")).toBe(presenceColorIndex("ana"));
  expect(new Set(["ana", "bruno", "clara", "diego"].map((id) => presenceColorIndex(id))).size).toBe(4);
  const web = require("../../../src/components/PresenceAvatars/presence");
  for (const id of ["ana", "bruno", "user-42", "x", "Ünïcode"]) expect(presenceColorIndex(id)).toBe(web.presenceColorIndex(id));
  const more = byLabel("Mostrar mais 2 pessoas");
  expect(more.props.accessibilityState).toMatchObject({ expanded: false });
  act(() => { more.props.onClick({}); });
  expect(byLabel("Mostrar mais 2 pessoas").props.accessibilityState).toMatchObject({ expanded: true });
  expect(byLabel("Diego Alves, ativo")).toBeTruthy();
  expect(byLabel("Elena Rocha, ausente")).toBeTruthy();
  act(() => { tree.update(<RefyProvider><PresenceCursors people={people} cursors={[{ id: "ana", x: 0.5, y: 0.5 }, { id: "clara", x: 0.2, y: 0.2 }]}><Text>Documento</Text></PresenceCursors></RefyProvider>); });
  const layer = tree.root.find((n) => typeof n.type === "string" && n.props.importantForAccessibility === "no-hide-descendants" && n.props.pointerEvents === "none");
  expect(layer.props.accessibilityElementsHidden).toBe(true);
  act(() => { layer.props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 200, height: 100 } } }); });
  const names = tree.root.findAll((n) => typeof n.type === "string" && n.props.children === "Ana Souza");
  expect(names.length).toBeGreaterThan(0);
  // Ausente não desenha cursor.
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.children === "Clara Mendes")).toHaveLength(0);
  act(() => { tree.unmount(); });
});

test("ImageCropper recorta em pixels da imagem, dá zoom pelos botões e pelas ações, move, recomeça e anuncia", () => {
  const { ImageCropper, getCropArea, cropStatus } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  expect(getCropArea({ naturalWidth: 1200, naturalHeight: 800, aspect: 3, zoom: 1, centerX: 0.5, centerY: 0.5 })).toEqual({ x: 0, y: 200, width: 1200, height: 400 });
  expect(cropStatus(1.4, 0.5, 0.5)).toBe("Zoom 140%. Centro a 50% na horizontal e 50% na vertical.");
  const done: { x: number; y: number; width: number; height: number }[] = [];
  const zooms: number[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><ImageCropper src="https://example.com/a.jpg" label="Foto de perfil" defaultZoom={2} onCropComplete={(a: never) => done.push(a)} onZoomChange={(z: number) => zooms.push(z)} /></RefyProvider>); });
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const frame = byLabel("Foto de perfil");
  expect(frame.props.accessibilityRole).toBe("adjustable");
  // Antes da imagem carregar, os botões de zoom ficam desligados.
  expect(byLabel("Aumentar zoom").props.accessibilityState).toMatchObject({ disabled: true });
  const image = tree.root.find((n) => typeof n.type === "string" && n.props.onLoad);
  act(() => { image.props.onLoad({ nativeEvent: { source: { width: 400, height: 400 } } }); });
  act(() => { frame.props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 300 } } }); });
  expect(done.at(-1)).toEqual({ x: 100, y: 100, width: 200, height: 200 });
  act(() => { byLabel("Aumentar zoom").props.onClick({}); });
  expect(zooms.at(-1)).toBe(2.1);
  expect(announce).toHaveBeenLastCalledWith("Zoom 210%. Centro a 50% na horizontal e 50% na vertical.");
  act(() => { byLabel("Foto de perfil").props.onAccessibilityAction({ nativeEvent: { actionName: "decrement" } }); });
  expect(zooms.at(-1)).toBe(2);
  // "Mover para a esquerda" leva a foto para a esquerda: o recorte anda para a direita.
  act(() => { byLabel("Foto de perfil").props.onAccessibilityAction({ nativeEvent: { actionName: "moveLeft" } }); });
  expect(done.at(-1)!.x).toBeGreaterThan(100);
  expect(byLabel("Foto de perfil").props.accessibilityValue.text).toMatch(/^Zoom 200%\. Centro a 5\d% na horizontal e 50% na vertical\.$/);
  act(() => { byLabel("Recomeçar").props.onClick({}); });
  expect(done.at(-1)).toEqual({ x: 100, y: 100, width: 200, height: 200 });
  // O arraste e a pinça vêm do PanResponder, ligado na própria moldura.
  expect(typeof byLabel("Foto de perfil").props.onResponderMove).toBe("function");
  act(() => { tree.unmount(); });
});

test("OverflowList mostra até maxVisible, o +N abre o Menu com os escondidos e colapsa do início", () => {
  const { OverflowList } = require("../src");
  const chosen: string[] = [];
  const hiddenSeen: string[][] = [];
  const items = ["Novo", "Baixar", "Compartilhar", "Arquivar", "Ajuda"].map((label) => ({ id: label.toLowerCase(), label }));
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><OverflowList label="Ações" items={items} maxVisible={2} onSelect={(id: string) => chosen.push(id)} onOverflowChange={(h: { id: string }[]) => hiddenSeen.push(h.map((i) => i.id))} /></RefyProvider>); });
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const buttons = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button").map((n) => n.props.accessibilityLabel);
  expect(buttons()).toEqual(["Novo", "Baixar", "mais 3 itens"]);
  expect(hiddenSeen).toEqual([["compartilhar", "arquivar", "ajuda"]]);
  act(() => { byLabel("mais 3 itens").props.onClick({}); });
  const menuItems = tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "menuitem");
  expect(menuItems.map((n) => n.props.accessibilityLabel)).toEqual(["Compartilhar", "Arquivar", "Ajuda"]);
  act(() => { menuItems[1].props.onClick({}); });
  expect(chosen).toEqual(["arquivar"]);
  act(() => { byLabel("Novo").props.onClick({}); });
  expect(chosen).toEqual(["arquivar", "novo"]);
  act(() => { tree.update(<RefyProvider><OverflowList label="Trilha" items={items} maxVisible={2} collapseFrom="start" /></RefyProvider>); });
  expect(buttons()).toEqual(["mais 3 itens", "Arquivar", "Ajuda"]);
  act(() => { tree.unmount(); });
});

test("SetupChecklist mostra o progresso, abre um passo por vez, lê o concluído, anuncia ao concluir, recolhe e dispensa", () => {
  const { SetupChecklist } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  const opened: string[][] = [];
  const pressed: string[] = [];
  let dismissed = 0;
  const steps = (done: string[]) => [
    { id: "email", title: "Confirmar e-mail", description: "Abra o link.", done: done.includes("email") },
    { id: "bank", title: "Adicionar conta", description: "Para os repasses.", done: done.includes("bank"), action: { label: "Adicionar", onSelect: () => pressed.push("bank") } },
    { id: "pay", title: "Primeiro pagamento", done: done.includes("pay") },
  ];
  let tree!: ReturnType<typeof create>;
  const element = (done: string[], props: Record<string, unknown> = {}) => (
    <RefyProvider><SetupChecklist title="Configure sua conta" items={steps(done)} onChange={(o: string[]) => opened.push(o)} onDismiss={() => { dismissed += 1; }} {...props} /></RefyProvider>
  );
  act(() => { tree = create(element(["email"])); });
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const texts = () => tree.root.findAllByType(Text).map((n) => n.props.children);
  expect(texts()).toContain("1 de 3 concluídos");
  expect(tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "progressbar").props.accessibilityValue).toEqual({ min: 0, max: 100, now: 33 });
  // O concluído é lido como "concluído"; o primeiro pendente começa aberto, com a ação.
  expect(byLabel("Confirmar e-mail, concluído").props.accessibilityState).toEqual({ expanded: false });
  expect(byLabel("Adicionar conta").props.accessibilityState).toEqual({ expanded: true });
  act(() => { byLabel("Adicionar").props.onClick({}); });
  expect(pressed).toEqual(["bank"]);
  // single: abrir outro fecha o primeiro. Passo sem nada dentro não é botão.
  act(() => { byLabel("Confirmar e-mail, concluído").props.onClick({}); });
  expect(opened.at(-1)).toEqual(["email"]);
  expect(byLabel("Adicionar conta").props.accessibilityState).toEqual({ expanded: false });
  expect(byLabel("Primeiro pagamento").props.accessibilityRole).toBeUndefined();
  // Nada é anunciado na primeira pintura; concluir anuncia o passo e o progresso.
  expect(announce).not.toHaveBeenCalled();
  act(() => { tree.update(element(["email", "bank"])); });
  expect(announce).toHaveBeenCalledWith("Passo concluído: Adicionar conta. 2 de 3 concluídos.");
  act(() => { tree.update(element(["email", "bank", "pay"])); });
  expect(announce).toHaveBeenLastCalledWith("Passo concluído: Primeiro pagamento. Todos os passos concluídos.");
  // Recolher deixa o título e o progresso; dispensar chama onDismiss.
  act(() => { byLabel("Passos").props.onClick({}); });
  expect(byLabel("Passos").props.accessibilityState).toEqual({ expanded: false });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Primeiro pagamento, concluído")).toHaveLength(0);
  expect(texts()).toContain("3 de 3 concluídos");
  act(() => { byLabel("Dispensar guia").props.onClick({}); });
  expect(dismissed).toBe(1);
  // multiple: abrir outro mantém o primeiro aberto.
  act(() => { tree.unmount(); });
  act(() => { tree = create(element([], { type: "multiple" })); });
  act(() => { byLabel("Adicionar conta").props.onClick({}); });
  expect(opened.at(-1)).toEqual(["email", "bank"]);
  act(() => { tree.unmount(); });
});

test("MaskedValue oculta sem desenhar o valor, formata no locale, alterna pelo olho e o grupo controla todos", () => {
  const { MaskedValue, MaskedValueGroup } = require("../src");
  const changes: boolean[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><MaskedValue value={1234.56} currency="BRL" label="saldo" onVisibleChange={(v: boolean) => changes.push(v)} /></RefyProvider>); });
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const all = () => tree.root.findAllByType(Text).map((n) => String(n.props.children)).join("|");
  const eye = () => byLabel("Mostrar saldo");
  expect(eye().props.accessibilityRole).toBe("togglebutton");
  expect(eye().props.accessibilityState).toEqual({ checked: false });
  expect(byLabel("Valor oculto")).toBeTruthy();
  expect(all()).toContain("R$\u00a0••••");
  expect(all()).not.toMatch(/[1-9]/);
  act(() => { eye().props.onClick({}); });
  expect(changes).toEqual([true]);
  expect(eye().props.accessibilityState).toEqual({ checked: true });
  expect(byLabel("R$\u00a01.234,56")).toBeTruthy();
  act(() => { tree.unmount(); });
  // Grupo: um olho só, e cada valor segue o grupo.
  act(() => { tree = create(<RefyProvider><MaskedValueGroup label="saldos"><MaskedValue value={10} currency="BRL" label="corrente" /><MaskedValue value={-20} currency="BRL" label="poupança" /></MaskedValueGroup></RefyProvider>); });
  const toggles = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "togglebutton");
  expect(toggles().map((n) => n.props.accessibilityLabel)).toEqual(["Mostrar saldos"]);
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Valor oculto")).toHaveLength(2);
  expect(all()).not.toContain("-");
  act(() => { toggles()[0].props.onClick({}); });
  expect(byLabel("R$\u00a010,00")).toBeTruthy();
  expect(byLabel("-R$\u00a020,00")).toBeTruthy();
  act(() => { tree.unmount(); });
});

test("LogViewer mostra nível em palavra, filtra, busca com contador, recolhe grupo, copia e anuncia erros novos em lote", () => {
  jest.useFakeTimers();
  const { LogViewer } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  const copied: string[] = [];
  const groups = [{ id: "a", title: "Instalar" }];
  const base = [
    { text: "Install", level: "info", group: "a" },
    { text: "\u001b[31mboom\u001b[0m", level: "error", group: "a" },
    { text: "warn: slow" },
    { text: "done" },
  ];
  const element = (entries: object[], streaming = true) => (
    <RefyProvider><LogViewer label="Log" entries={entries} groups={groups} streaming={streaming} copyToClipboard={(s: string) => { copied.push(s); }} /></RefyProvider>
  );
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(element(base)); });
  const find = (label: string) => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const byLabel = (label: string) => find(label)[0];
  const texts = () => tree.root.findAllByType(Text).map((n) => [n.props.children].flat().join("")).join("|");
  // Nível em palavra (lido do texto quando falta) e ANSI sem escape no texto.
  expect(byLabel("2, ERRO, boom")).toBeTruthy();
  expect(byLabel("3, AVISO, warn: slow")).toBeTruthy();
  expect(texts()).not.toContain("\u001b");
  // Filtro por nível: togglebutton com o estado.
  const warn = () => byLabel("Avisos 1");
  expect(warn().props.accessibilityRole).toBe("togglebutton");
  expect(warn().props.accessibilityState).toEqual({ checked: true });
  act(() => { warn().props.onClick({}); });
  expect(warn().props.accessibilityState).toEqual({ checked: false });
  expect(find("3, AVISO, warn: slow")).toHaveLength(0);
  // Busca com contador.
  const search = tree.root.findAllByType(TextInput).find((n) => n.props.accessibilityLabel === "Buscar no log")!;
  act(() => { search.props.onChangeText("o"); });
  expect(texts()).toContain("1 de 3");
  act(() => { search.props.onSubmitEditing(); });
  expect(texts()).toContain("2 de 3");
  // Grupo recolhe.
  const header = () => byLabel("Instalar, 2 linhas, ERRO 1");
  expect(header().props.accessibilityState).toEqual({ expanded: true });
  act(() => { header().props.onClick({}); });
  expect(header().props.accessibilityState).toEqual({ expanded: false });
  expect(find("1, INFO, Install")).toHaveLength(0);
  // Copiar pela ação do leitor de tela.
  const row = byLabel("4, done");
  expect(row.props.accessibilityActions.map((a: { label: string }) => a.label)).toEqual(["Copiar linha 4", "Copiar link da linha 4"]);
  // Erros novos: um anúncio só, depois de 1 s; o fim do streaming também.
  announce.mockClear();
  act(() => { tree.update(element([...base, { text: "x", level: "error" }, { text: "y", level: "error" }])); });
  expect(announce).not.toHaveBeenCalled();
  act(() => { jest.advanceTimersByTime(1000); });
  expect(announce).toHaveBeenCalledWith("2 erros novos");
  act(() => { tree.update(element([...base, { text: "x", level: "error" }, { text: "y", level: "error" }], false)); });
  expect(announce).toHaveBeenLastCalledWith("Log encerrado, 6 linhas");
  act(() => { tree.unmount(); });
});

test("LogViewer copia a linha e o link e o painel Ir para o fim volta a seguir", async () => {
  const { LogViewer } = require("../src");
  const copied: string[] = [];
  const changes: boolean[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><LogViewer label="Log" lines={["INFO ok", "ERROR fail"]} onFollowChange={(f: boolean) => changes.push(f)} copyToClipboard={(s: string) => { copied.push(s); }} lineHref={(n: number) => `https://ci.example/run#L${n}`} /></RefyProvider>); });
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  await act(async () => { byLabel("2, ERRO, ERROR fail").props.onAccessibilityAction({ nativeEvent: { actionName: "copyLine" } }); });
  await act(async () => { byLabel("2, ERRO, ERROR fail").props.onAccessibilityAction({ nativeEvent: { actionName: "copyLink" } }); });
  expect(copied).toEqual(["ERROR fail", "https://ci.example/run#L2"]);
  act(() => { byLabel("Seguir o fim").props.onClick({}); });
  expect(changes).toEqual([false]);
  act(() => { byLabel("Ir para o fim").props.onClick({}); });
  expect(changes).toEqual([false, true]);
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Ir para o fim")).toHaveLength(0);
  act(() => { tree.unmount(); });
});

test("KeyValueEditor oculta pelo MaskedValue, valida a chave, cola um .env no campo de chave, remove e exporta", async () => {
  const { KeyValueEditor } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  const changes: { key: string; value: string }[][] = [];
  const copied: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><KeyValueEditor label="Variáveis" defaultValue={[{ key: "API", value: "segredo" }, { key: "1BAD", value: "y", secret: false }]} allowExport onChange={(p: { key: string; value: string }[]) => changes.push(p)} copyToClipboard={(s: string) => { copied.push(s); }} /></RefyProvider>); });
  const find = (label: string) => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const byLabel = (label: string) => find(label)[0];
  const input = (label: string) => tree.root.findAllByType(TextInput).find((n) => n.props.accessibilityLabel === label)!;
  const all = () => tree.root.findAllByType(Text).map((n) => [n.props.children].flat().join("")).join("|");
  // Oculto: o MaskedValue não desenha o valor.
  expect(byLabel("Mostrar API").props.accessibilityState).toEqual({ checked: false });
  expect(all()).not.toContain("segredo");
  expect(input("Chave, linha 2").props.accessibilityHint).toBe("Use letras, números e _, sem começar com número.");
  act(() => { byLabel("Mostrar API").props.onClick({}); });
  expect(input("Valor de API").props.value).toBe("segredo");
  expect(byLabel("Mostrar API").props.accessibilityState).toEqual({ checked: true });
  act(() => { byLabel("Mostrar API").props.onClick({}); });
  expect(find("Valor de API")).toHaveLength(0);
  // Chave repetida.
  act(() => { input("Chave, linha 2").props.onChangeText("API"); });
  expect(input("Chave, linha 2").props.accessibilityHint).toBe("Esta chave já está na lista.");
  act(() => { input("Chave, linha 2").props.onChangeText("HOST"); });
  // Digitar "API=" letra a letra numa linha nova não é colar: não apaga o valor da API que já existe.
  act(() => { byLabel("Adicionar variável").props.onClick({}); });
  for (const typed of ["A", "AP", "API", "API="]) act(() => { input("Chave, linha 3").props.onChangeText(typed); });
  expect(input("Chave, linha 3").props.value).toBe("API=");
  expect(changes.at(-1)![0]).toEqual({ key: "API", value: "segredo" });
  act(() => { byLabel("Remover API=").props.onClick({}); });
  // Adicionar e colar um .env inteiro no campo de chave novo.
  act(() => { byLabel("Adicionar variável").props.onClick({}); });
  act(() => { input("Chave, linha 3").props.onChangeText("# comentário\nexport PORT=8080\nAPI=\"novo valor\"\n"); });
  expect(announce).toHaveBeenLastCalledWith("2 variáveis adicionadas do .env");
  expect(changes.at(-1)).toEqual([{ key: "API", value: "novo valor" }, { key: "HOST", value: "y", secret: false }, { key: "PORT", value: "8080" }]);
  // Remover anuncia.
  act(() => { byLabel("Remover HOST").props.onClick({}); });
  expect(announce).toHaveBeenLastCalledWith("HOST removida");
  expect(changes.at(-1)!.map((p) => p.key)).toEqual(["API", "PORT"]);
  // "Colar .env" abre o campo de várias linhas.
  act(() => { byLabel("Colar .env").props.onClick({}); });
  act(() => { input("Conteúdo de um arquivo .env").props.onChangeText("DEBUG=1"); });
  act(() => { byLabel("Adicionar variáveis").props.onClick({}); });
  expect(changes.at(-1)!.map((p) => p.key)).toEqual(["API", "PORT", "DEBUG"]);
  // Exportar.
  await act(async () => { byLabel("Copiar como .env").props.onClick({}); });
  expect(copied).toEqual(['API="novo valor"\nPORT=8080\nDEBUG=1\n']);
  expect(announce).toHaveBeenLastCalledWith("3 variáveis copiadas como .env");
  act(() => { tree.unmount(); });
});

test("InlineEdit abre no toque, valida com erro anunciado, confirma, cancela e salva com Promise", async () => {
  const { InlineEdit } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  const confirmed: string[] = [];
  const cancelled: number[] = [];
  let tree!: ReturnType<typeof create>;
  const element = (props: Record<string, unknown> = {}) => (
    <RefyProvider><InlineEdit label="Título" defaultValue="Plano" validate={(v: string) => (v.trim() ? undefined : "O título não pode ficar vazio.")} onConfirm={(v: string) => { confirmed.push(v); }} onCancel={() => cancelled.push(1)} {...props} /></RefyProvider>
  );
  act(() => { tree = create(element()); });
  const byLabel = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const input = () => tree.root.findByType(TextInput);
  act(() => { byLabel("Editar título: Plano").props.onClick({}); });
  expect(input().props.value).toBe("Plano");
  act(() => { input().props.onChangeText("  "); });
  act(() => { input().props.onSubmitEditing(); });
  expect(announce).toHaveBeenCalledWith("O título não pode ficar vazio.");
  expect(confirmed).toEqual([]);
  act(() => { input().props.onChangeText("Plano novo"); });
  act(() => { input().props.onSubmitEditing(); });
  expect(confirmed).toEqual(["Plano novo"]);
  expect(byLabel("Editar título: Plano novo")).toBeTruthy();
  // Cancelar devolve o valor salvo; sair do campo confirma.
  act(() => { byLabel("Editar título: Plano novo").props.onClick({}); });
  act(() => { input().props.onChangeText("Descartado"); });
  act(() => { byLabel("Cancelar").props.onClick({}); });
  expect(cancelled).toEqual([1]);
  expect(byLabel("Editar título: Plano novo")).toBeTruthy();
  act(() => { byLabel("Editar título: Plano novo").props.onClick({}); });
  act(() => { input().props.onChangeText("Pelo blur"); });
  act(() => { input().props.onBlur(); });
  expect(confirmed).toEqual(["Plano novo", "Pelo blur"]);
  // Promise: rejeição mantém o campo aberto com o erro; sucesso fecha e anuncia "Salvo".
  let finish!: (ok: boolean) => void;
  act(() => { tree.update(element({ onConfirm: () => new Promise<void>((resolve, reject) => { finish = (ok) => (ok ? resolve() : reject("Servidor fora do ar.")); }) })); });
  act(() => { byLabel("Editar título: Pelo blur").props.onClick({}); });
  act(() => { input().props.onChangeText("Plano final"); });
  act(() => { input().props.onSubmitEditing(); });
  expect(input().props.editable).toBe(false);
  expect(announce).toHaveBeenCalledWith("Salvando…");
  await act(async () => { finish(false); });
  expect(announce).toHaveBeenCalledWith("Servidor fora do ar.");
  expect(input().props.editable).toBe(true);
  act(() => { input().props.onSubmitEditing(); });
  await act(async () => { finish(true); });
  expect(announce).toHaveBeenCalledWith("Salvo");
  expect(byLabel("Editar título: Plano final")).toBeTruthy();
  // Vazio mostra o placeholder; desligado não abre.
  act(() => { tree.update(<RefyProvider><InlineEdit label="Nota" defaultValue="" /></RefyProvider>); });
  act(() => { tree.unmount(); });
  act(() => { tree = create(<RefyProvider><InlineEdit label="Nota" defaultValue="" disabled /></RefyProvider>); });
  expect(byLabel("Adicionar nota").props.accessibilityState).toEqual({ disabled: true });
  act(() => { tree.unmount(); });
});

test("SortableList move com os botões e com as ações do leitor de tela, anuncia e respeita item fixo", () => {
  const { SortableList } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility");
  const moves: [string[], { from: number; to: number }][] = [];
  const items = [
    { id: "a", label: "Pauta", disabled: true },
    { id: "b", label: "Entrevistas" },
    { id: "c", label: "Telas" },
  ];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><SortableList label="Tarefas" items={items} onReorder={(next: { id: string }[], move: { from: number; to: number }) => moves.push([next.map((i) => i.id), move])} /></RefyProvider>); });
  const rows = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessible === true && Array.isArray(n.props.accessibilityActions));
  expect(tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "list").props.accessibilityLabel).toBe("Tarefas");
  expect(rows().map((r) => r.props.accessibilityLabel)).toEqual(["Pauta, posição 1 de 3", "Entrevistas, posição 2 de 3", "Telas, posição 3 de 3"]);
  // Item fixo sem ações; nas pontas, só a ação que cabe.
  expect(rows()[0].props.accessibilityActions).toEqual([]);
  expect(rows()[2].props.accessibilityActions.map((a: { name: string }) => a.name)).toEqual(["moveUp"]);
  act(() => { rows()[2].props.onAccessibilityAction({ nativeEvent: { actionName: "moveUp" } }); });
  expect(moves).toEqual([[["a", "c", "b"], { from: 2, to: 1 }]]);
  expect(announce).toHaveBeenCalledWith("Telas movido para a posição 2 de 3.");
  const button = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && n.props.accessibilityLabel === label);
  act(() => { button("Mover Telas para baixo").props.onClick({}); });
  expect(moves[1]).toEqual([["a", "b", "c"], { from: 1, to: 2 }]);
  expect(button("Mover Pauta para baixo").props.accessibilityState).toEqual({ disabled: true });
  // Botões com alvo de 44 pt.
  expect(button("Mover Entrevistas para cima").props.style).toEqual(expect.objectContaining({ width: 44, height: 44 }));
  act(() => { tree.unmount(); });
});

test("Gantt lê o item por extenso, abre e fecha grupos no toque e abre o item", () => {
  const { Gantt, ganttItemLabel } = require("../src");
  const opened: string[] = [];
  const items = [
    { id: "api", label: "API", start: "2027-02-01", end: "2027-03-19", group: "Construção", progress: 55, status: "on-track", owner: "Diego" },
    { id: "beta", label: "Lançamento beta", start: "2027-03-03", end: "2027-03-21", group: "Construção", progress: 60, status: "late", dependsOn: ["api"] },
    { id: "ga", label: "Lançamento", start: "2027-04-30", end: "2027-04-30", milestone: true },
  ];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Gantt items={items} today="2027-03-12" onItemClick={(i: { id: string }) => opened.push(i.id)} /></RefyProvider>); });
  const byLabel = (label: string) => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const beta = "Lançamento beta, 3 de março a 21 de março, 60% concluído, atrasado, depois de API";
  expect(byLabel(beta)).toHaveLength(1);
  expect(byLabel("Lançamento, marco, 30 de abril, planejado")).toHaveLength(1);
  const group = byLabel("Construção, 2 itens")[0];
  expect(group.props.accessibilityState.expanded).toBe(true);
  act(() => { byLabel(beta)[0].props.onClick({}); });
  expect(opened).toEqual(["beta"]);
  act(() => { group.props.onClick({}); });
  expect(byLabel("Construção, 2 itens")[0].props.accessibilityState.expanded).toBe(false);
  expect(byLabel(beta)).toHaveLength(0);
  // selectedId marca a linha aberta em outro lugar (uma gaveta) como selecionada; as outras ficam "não".
  act(() => { tree.unmount(); tree = create(<RefyProvider><Gantt items={items} today="2027-03-12" selectedId="api" /></RefyProvider>); });
  const api = tree.root.findAll((n) => typeof n.type === "string" && String(n.props.accessibilityLabel ?? "").startsWith("API, "));
  expect(api[0].props.accessibilityState).toMatchObject({ selected: true });
  expect(byLabel(beta)[0].props.accessibilityState).toMatchObject({ selected: false });
  expect(ganttItemLabel({ id: "x", label: "Virada", start: "2026-12-20", end: "2027-01-10", owner: "Ana" })).toBe("Virada, 20 de dezembro de 2026 a 10 de janeiro de 2027, planejado, responsável Ana");
  act(() => { tree.unmount(); });
});

test("SeatMap anuncia assento por extenso, não escolhe ocupado, respeita max e conta na região live", () => {
  const { SeatMap } = require("../src");
  const changes: string[][] = [];
  const rows = [
    { label: "12", seats: [{ id: "12A", label: "12A", category: "c" }, { id: "12B", label: "12B", status: "occupied" }, null, { id: "12C", label: "12C", category: "c" }, { id: "12D", label: "12D" }] },
  ];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><SeatMap rows={rows} max={2} categories={[{ id: "c", label: "Conforto", price: 45 }]} formatPrice={(n: number) => `R$ ${n}`} onChange={(v: string[]) => changes.push(v)} /></RefyProvider>); });
  const seat = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const live = () => tree.root.find((n) => n.type === Text && n.props.accessibilityLiveRegion === "polite").props.children;
  expect(live()).toBe("Nenhum assento selecionado");
  const taken = seat("Assento 12B, corredor, ocupado");
  expect(taken.props.accessibilityState).toEqual({ selected: false, disabled: true });
  act(() => { seat("Assento 12C, corredor, Conforto, R$ 45, disponível").props.onClick({}); });
  expect(live()).toBe("1 de 2 assentos selecionados: 12C");
  expect(seat("Assento 12C, corredor, Conforto, R$ 45, selecionado").props.accessibilityState.selected).toBe(true);
  act(() => { seat("Assento 12A, janela, Conforto, R$ 45, disponível").props.onClick({}); });
  act(() => { seat("Assento 12D, janela, disponível").props.onClick({}); });
  expect(live()).toBe("Você pode escolher até 2 assentos");
  expect(changes).toEqual([["12C"], ["12C", "12A"]]);
  act(() => { tree.unmount(); });
});

test("SeatMap com passengers: assento do passageiro ativo, vez do próximo, troca no limite e anúncio", () => {
  const { SeatMap } = require("../src");
  const seen: Record<string, string>[] = [];
  const rows = [
    { label: "3", seats: [{ id: "3A", label: "3A" }, { id: "3B", label: "3B" }, null, { id: "3C", label: "3C" }, { id: "3D", label: "3D" }] },
  ];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><SeatMap rows={rows} passengers={[{ id: "a", name: "Ana" }, { id: "l", name: "Leo" }]} onAssignmentsChange={(v: Record<string, string>) => seen.push(v)} /></RefyProvider>); });
  const seat = (re: RegExp) => tree.root.find((n) => typeof n.type === "string" && re.test(n.props.accessibilityLabel ?? "") && n.props.accessibilityRole === "button");
  const radio = (name: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "radio" && n.props.accessibilityLabel.startsWith(name));
  const live = () => tree.root.find((n) => n.type === Text && n.props.accessibilityLiveRegion === "polite").props.children;
  expect(radio("Ana").props.accessibilityState.checked).toBe(true);
  act(() => { seat(/^Assento 3A,/).props.onClick({}); });
  expect(live()).toBe("Assento 3A para Ana");
  expect(seat(/^Assento 3A,/).props.accessibilityLabel).toBe("Assento 3A, janela, de Ana, passageiro 1");
  expect(radio("Leo").props.accessibilityState.checked).toBe(true);
  act(() => { seat(/^Assento 3B,/).props.onClick({}); });
  act(() => { seat(/^Assento 3C,/).props.onClick({}); });
  expect(live()).toBe("Assento 3C para Leo");
  expect(seen[seen.length - 1]).toEqual({ a: "3A", l: "3C" });
  act(() => { radio("Ana").props.onClick({}); });
  act(() => { seat(/^Assento 3A,/).props.onClick({}); });
  expect(live()).toBe("Assento 3A liberado, Ana está sem assento");
  act(() => { tree.unmount(); });
});

test("Calendar com isDateDisabled: dia desligado não escolhe e é lido como desativado; sem a prop, nada muda", () => {
  const { Calendar } = require("../src");
  const picked: Date[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Calendar defaultMonth={new Date(2027, 2, 1)} isDateDisabled={(d: Date) => d.getDate() === 19} onChange={(d: Date) => picked.push(d)} /></RefyProvider>); });
  const day = (n: number) => tree.root.find((x) => typeof x.type === "string" && x.props.accessibilityRole === "button" && (x.props.accessibilityLabel ?? "").includes(` ${n} de março de 2027`));
  expect(day(19).props.accessibilityState.disabled).toBe(true);
  act(() => { day(19).props.onClick?.({}); });
  expect(picked).toHaveLength(0);
  act(() => { day(18).props.onClick({}); });
  expect(picked).toHaveLength(1);
  act(() => { tree.unmount(); });
  act(() => { tree = create(<RefyProvider><Calendar defaultMonth={new Date(2027, 2, 1)} /></RefyProvider>); });
  expect(day(19).props.accessibilityState.disabled).toBe(false);
  act(() => { tree.unmount(); });
});

test("Masonry põe cada item na coluna mais baixa, na ordem dos filhos", () => {
  const { placeInColumns } = require("../src/components/Masonry");
  expect(placeInColumns([300, 100, 200, 100, 100], 2)).toEqual([[0, 3], [1, 2, 4]]);
  expect(placeInColumns([1, 1, 1], 1)).toEqual([[0, 1, 2]]);
});

test("Mentions abre a lista no @, filtra sem acento, insere no toque e apaga a menção inteira", () => {
  const { Mentions } = require("../src");
  const changes: [string, { label: string }[]][] = [];
  const people = [{ id: "ana", label: "Ana Souza" }, { id: "joao", label: "João Pereira", description: "@joao" }];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Mentions label="Comentário" options={people} onChange={(v: string, refs: { label: string }[]) => changes.push([v, refs])} /></RefyProvider>); });
  const input = () => tree.root.findByType(TextInput);
  const options = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "option");
  act(() => { input().props.onChangeText("Oi @jo"); });
  expect(options().map((o) => o.props.accessibilityLabel)).toEqual(["João Pereira, @joao"]);
  act(() => { input().props.onChangeText("Oi @joa"); });
  expect(tree.root.findAll((n) => n.props.accessibilityLiveRegion === "polite" && n.type === Text).map((n) => n.props.children)).toContain("1 sugestão");
  act(() => { options()[0].props.onClick({}); });
  expect(changes.at(-1)![0]).toBe("Oi @João Pereira ");
  expect(changes.at(-1)![1].map((m) => m.label)).toEqual(["João Pereira"]);
  expect(options()).toHaveLength(0);
  // A menção aparece destacada dentro do campo.
  expect(input().findAllByType(Text).map((n) => n.props.children)).toContain("@João Pereira");
  // Apagar a última letra da menção apaga a menção inteira.
  act(() => { input().props.onChangeText("Oi @João Pereir "); });
  expect(changes.at(-1)).toEqual(["Oi  ", []]);
  act(() => { input().props.onChangeText("Oi @xyz"); });
  expect(tree.root.findAllByType(Text).map((n) => n.props.children)).toContain("Ninguém encontrado");
  act(() => { tree.unmount(); });
});

test("RichTextEditor escreve markdown pela barra, limpa o HTML de entrada, insere @menção e bloco do / e recusa link perigoso", () => {
  const { RichTextEditor } = require("../src");
  const changes: { html: string; markdown: string }[] = [];
  const people = [{ id: "ana", label: "Ana Souza" }, { id: "bruno", label: "Bruno Lima" }];
  const blocks = [{ id: "h", label: "Título", block: "heading" }, { id: "q", label: "Citação", block: "quote" }];
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(<RefyProvider><RichTextEditor label="Descrição" defaultValue={'<p>Oi <b>time</b><script>alert(1)</script><img src=x onerror=alert(1)> <a href="javascript:alert(1)">ruim</a></p>'} mentionOptions={people} slashItems={blocks} onChange={(v: { html: string; markdown: string }) => changes.push(v)} /></RefyProvider>);
  });
  const field = () => tree.root.findAll((n) => n.type === TextInput).find((n) => n.props.accessibilityLabel === "Descrição")!;
  const tool = (name: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "togglebutton" && n.props.accessibilityLabel === name);
  expect(field().props.value).toBe("Oi **time** ruim");
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "toolbar")).toHaveLength(1);
  // Negrito na seleção vira **…**; o botão fica marcado.
  act(() => { field().props.onSelectionChange({ nativeEvent: { selection: { start: 0, end: 2 } } }); });
  act(() => { tool("Negrito").props.onClick({}); });
  expect(changes.at(-1)!.markdown).toBe("**Oi** **time** ruim");
  expect(changes.at(-1)!.html).toBe("<p><strong>Oi</strong> <strong>time</strong> ruim</p>");
  expect(tool("Negrito").props.accessibilityState.checked).toBe(true);
  // Lista com marcadores liga "- " na linha.
  act(() => { tool("Lista com marcadores").props.onClick({}); });
  expect(changes.at(-1)!.markdown).toBe("- **Oi** **time** ruim");
  expect(changes.at(-1)!.html).toBe("<ul><li><strong>Oi</strong> <strong>time</strong> ruim</li></ul>");
  // @ abre as pessoas acima do campo; tocar insere a menção, que vira span no HTML.
  act(() => { field().props.onChangeText("- **Oi** **time** ruim\nObrigado @an"); });
  const options = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "option");
  expect(options().map((o) => o.props.accessibilityLabel)).toEqual(["Ana Souza"]);
  expect(tree.root.findAll((n) => n.type === Text && n.props.accessibilityLiveRegion === "polite").map((n) => n.props.children)).toContain("1 sugestão");
  act(() => { options()[0].props.onClick({}); });
  expect(changes.at(-1)!.markdown).toBe("- **Oi** **time** ruim\nObrigado @Ana Souza ");
  expect(changes.at(-1)!.html).toContain('<span data-mention-id="ana">@Ana Souza</span>');
  // "/" no começo da linha abre os blocos; tocar troca pelo markdown do bloco.
  act(() => { field().props.onChangeText("- **Oi** **time** ruim\nObrigado @Ana Souza \n\n/tít"); });
  expect(options().map((o) => o.props.accessibilityLabel)).toEqual(["Título"]);
  act(() => { options()[0].props.onClick({}); });
  act(() => { field().props.onChangeText(`${changes.at(-1)!.markdown}Plano`); });
  expect(changes.at(-1)!.html).toContain("<h2>Plano</h2>");
  // Link: javascript: é recusado com erro; endereço sem protocolo ganha https://.
  act(() => { field().props.onSelectionChange({ nativeEvent: { selection: { start: 0, end: 0 } } }); });
  act(() => { tool("Link").props.onClick({}); });
  const address = () => tree.root.findAll((n) => n.type === TextInput).find((n) => n.props.accessibilityLabel === "Endereço do link")!;
  act(() => { address().props.onChangeText("javascript:alert(1)"); });
  act(() => { address().props.onSubmitEditing(); });
  expect(tree.root.findAllByType(Text).map((n) => n.props.children)).toContain("Use um endereço da web ou um e-mail, como https://exemplo.com.");
  act(() => { address().props.onChangeText("exemplo.com"); });
  act(() => { address().props.onSubmitEditing(); });
  expect(changes.at(-1)!.markdown.startsWith("[https://exemplo.com](https://exemplo.com)")).toBe(true);
  expect(changes.at(-1)!.html).toContain('<a href="https://exemplo.com">');
  for (const change of changes) expect(change.html).not.toMatch(/script|onerror|javascript:|<img/);
  act(() => { tree.unmount(); });
  // Somente leitura: sem barra e sem edição.
  act(() => { tree = create(<RefyProvider><RichTextEditor label="Nota" readOnly defaultValue="<p>Fixo</p>" /></RefyProvider>); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "toolbar")).toHaveLength(0);
  expect(tree.root.findByType(TextInput).props.editable).toBe(false);
  act(() => { tree.unmount(); });
});

test("SlashMenu abre os blocos no /, filtra sem acento, troca pelo markdown no toque e não abre no meio da palavra", () => {
  const { SlashMenu } = require("../src");
  const values: string[] = [];
  const chosen: string[] = [];
  const items = [{ id: "h", label: "Título", block: "heading", keywords: "heading" }, { id: "l", label: "Lista", block: "bulletList" }, { id: "d", label: "Data de hoje", insert: "20/12 " }];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><SlashMenu label="Notas" items={items} onChange={(v: string) => values.push(v)} onSelect={(item: { id: string }) => chosen.push(item.id)} /></RefyProvider>); });
  const input = () => tree.root.findByType(TextInput);
  const options = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.role === "option");
  act(() => { input().props.onChangeText("/"); });
  expect(options()).toHaveLength(3);
  expect(tree.root.findAll((n) => n.type === Text && n.props.accessibilityLiveRegion === "polite").map((n) => n.props.children)).toContain("3 blocos");
  act(() => { input().props.onChangeText("/titu"); });
  expect(options().map((o) => o.props.accessibilityLabel)).toEqual(["Título"]);
  act(() => { options()[0].props.onClick({}); });
  expect(values.at(-1)).toBe("## ");
  expect(chosen).toEqual(["h"]);
  expect(options()).toHaveLength(0);
  act(() => { input().props.onChangeText("## e/ou"); });
  expect(options()).toHaveLength(0);
  act(() => { input().props.onChangeText("## e/ou /data"); });
  act(() => { options()[0].props.onClick({}); });
  expect(values.at(-1)).toBe("## e/ou 20/12 ");
  act(() => { input().props.onChangeText("## e/ou 20/12 /zzz"); });
  expect(tree.root.findAllByType(Text).map((n) => n.props.children)).toContain("Nenhum bloco encontrado");
  act(() => { tree.unmount(); });
});

const storyUsers = [
  { id: "ana", name: "Ana", items: [{ id: "a1", type: "image", src: "https://x.test/a1.jpg", alt: "Varanda" }, { id: "a2", type: "image", src: "https://x.test/a2.jpg", alt: "Janela", seen: true }, { id: "a3", type: "image", src: "https://x.test/a3.jpg", alt: "Sala", duration: 8 }] },
  { id: "bruno", name: "Bruno", items: [{ id: "b1", type: "video", src: "https://x.test/b1.mp4", alt: "Cores do tema" }] },
  { id: "diego", name: "Diego", seen: true, items: [{ id: "d1", type: "image", src: "https://x.test/d1.jpg", alt: "Campo" }] },
];

test("StoryRing diz quantos itens são novos, fica cinza quando tudo foi visto e chama onSelect", () => {
  const { StoryRing } = require("../src");
  const picked: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><StoryRing users={storyUsers} onSelect={(id: string) => picked.push(id)} /></RefyProvider>); });
  const buttons = tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button").map((n) => n.props.accessibilityLabel);
  expect(buttons).toEqual(["Ver stories de Ana, 2 novos", "Ver stories de Bruno, 1 novo", "Ver stories de Diego"]);
  act(() => { tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Ver stories de Diego").props.onClick({}); });
  expect(picked).toEqual(["diego"]);
  act(() => { tree.unmount(); });
});

test("StoryViewer avança sozinho com a foto carregada, pausa no botão e ao segurar, navega no toque e fecha ao deslizar para baixo", () => {
  jest.useFakeTimers({ now: new Date("2026-12-20T10:00:00Z") });
  const { StoryViewer } = require("../src");
  const seen: string[] = [];
  const opened: boolean[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><StoryViewer users={storyUsers} open startUserId="ana" onSeen={(u: string, i: string) => seen.push(`${u}/${i}`)} onOpenChange={(v: boolean) => opened.push(v)} /></RefyProvider>); });
  const host = (label: string) => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  const photo = (alt: string) => tree.root.findAll((n) => n.props.accessibilityLabel === alt && typeof n.props.onLoad === "function")[0];
  const stage = () => tree.root.find((n) => typeof n.type === "string" && n.props.testID === "story-stage");
  const tap = (x: number, y = 300, toY = y) => {
    act(() => { stage().props.onResponderGrant({ nativeEvent: { pageX: x, pageY: y, locationX: x } }); });
    act(() => { stage().props.onResponderRelease({ nativeEvent: { pageX: x, pageY: toY, locationX: x } }); });
  };
  expect(seen).toEqual(["ana/a1"]);
  act(() => { stage().props.onLayout({ nativeEvent: { layout: { width: 300, height: 600 } } }); });
  // Sem carregar, a foto não conta tempo.
  act(() => { jest.advanceTimersByTime(6000); });
  expect(photo("Varanda")).toBeTruthy();
  act(() => { photo("Varanda").props.onLoad(); });
  act(() => { jest.advanceTimersByTime(5100); });
  expect(photo("Janela")).toBeTruthy();
  act(() => { photo("Janela").props.onLoad(); });
  const pause = host("Pausar");
  expect(pause.props.accessibilityState.checked).toBe(false);
  act(() => { pause.props.onClick({}); });
  expect(host("Pausar").props.accessibilityState.checked).toBe(true);
  act(() => { jest.advanceTimersByTime(20000); });
  expect(photo("Janela")).toBeTruthy();
  act(() => { host("Pausar").props.onClick({}); });
  // Segurar (mais de 250 ms) pausa; soltar não navega.
  act(() => { stage().props.onResponderGrant({ nativeEvent: { pageX: 250, pageY: 300, locationX: 250 } }); });
  act(() => { jest.advanceTimersByTime(300); });
  act(() => { jest.advanceTimersByTime(9000); });
  act(() => { stage().props.onResponderRelease({ nativeEvent: { pageX: 250, pageY: 300, locationX: 250 } }); });
  expect(photo("Janela")).toBeTruthy();
  // Metade direita avança, esquerda volta.
  tap(250);
  expect(photo("Sala")).toBeTruthy();
  tap(50);
  expect(photo("Janela")).toBeTruthy();
  act(() => { host("Próximo story").props.onClick({}); });
  act(() => { host("Próximo story").props.onClick({}); });
  // Vídeo sem player: mostra o alt e dura 5 s.
  expect(host("Cores do tema")).toBeTruthy();
  expect(seen).toEqual(["ana/a1", "ana/a2", "ana/a3", "ana/a2", "ana/a3", "bruno/b1"]);
  act(() => { jest.advanceTimersByTime(5100); });
  expect(photo("Campo")).toBeTruthy();
  tap(150, 200, 360);
  expect(opened).toEqual([false]);
  act(() => { tree.unmount(); });
  jest.useRealTimers();
});

test("DiffView mostra linhas adicionadas e removidas com texto, conta e abre as linhas recolhidas", () => {
  const { DiffView } = require("../src");
  const old = Array.from({ length: 20 }, (_, i) => `linha ${i + 1}`).join("\n");
  const next = old.replace("linha 3", "linha três").replace("linha 18", "linha 18\nnova");
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><DiffView oldText={old} newText={next} filename="notas.txt" mode="split" /></RefyProvider>); });
  const labels = () => tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.accessibilityLabel === "string").map((n) => n.props.accessibilityLabel);
  expect(labels()).toContain("2 adições, 1 remoção");
  expect(labels()).toContain("removida, linha 3: linha 3");
  expect(labels()).toContain("adicionada, linha 3: linha três");
  expect(labels()).toContain("adicionada, linha 19: nova");
  const expand = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityLabel === "Mostrar 9 linhas");
  expect(labels()).not.toContain("sem mudança, linha 10: linha 10");
  act(() => { expand.props.onClick({}); });
  expect(labels()).toContain("sem mudança, linha 10: linha 10");
  // Destaque por palavra: só "três" ganha fundo.
  const marked = tree.root.findAll((n) => n.type === Text && n.props.style?.backgroundColor && n.props.children === "três");
  expect(marked.length).toBeGreaterThan(0);
  act(() => { tree.unmount(); });
});

test("a lógica pura do DiffView é cópia idêntica da web", () => {
  const { readFileSync } = require("node:fs");
  const { join } = require("node:path");
  expect(readFileSync(join(__dirname, "../src/pure/diff.ts"), "utf8")).toBe(readFileSync(join(__dirname, "../../../src/components/DiffView/diff.ts"), "utf8"));
});

test("ImageGallery em destaque: a legenda sobre a miniatura quebra em até duas linhas em vez de cortar em uma", () => {
  const { ImageGallery } = require("../src");
  const images = [
    { src: "https://example.com/a.jpg", alt: "Lamp on a desk", caption: "Natural oak, lit" },
    { src: "https://example.com/b.jpg", alt: "Living room", caption: "In the living room" },
    { src: "https://example.com/c.jpg", alt: "Reading corner", caption: "In the reading corner" },
  ];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><ImageGallery images={images} label="Lamp photos" layout="featured" /></RefyProvider>); });
  const host = tree.root.findAll((node) => typeof node.props.onLayout === "function")[0];
  act(() => host.props.onLayout({ nativeEvent: { layout: { width: 330, height: 330 } } }));
  const caption = tree.root.findAll((node) => node.type === Text && node.props.children === "In the reading corner")[0];
  expect(caption.props.numberOfLines).toBe(2);
  act(() => { tree.unmount(); });
});

test("WizardStepper: uma marca de progresso, compacto com Etapa i de n, próxima e lista que volta", () => {
  const { WizardStepper } = require("../src");
  const steps = [{ id: "a", label: "Objetivo" }, { id: "b", label: "Detalhes" }, { id: "c", label: "Formato" }, { id: "d", label: "Revisão", disabled: true }];
  const changes: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><WizardStepper variant="compact" label="Cadastro" steps={steps} current="b" onStepChange={(id: string) => changes.push(id)} /></RefyProvider>); });
  const texts = () => tree.root.findAllByType(Text).map((node) => [].concat(node.props.children).join(""));
  expect(texts()).toEqual(expect.arrayContaining(["Etapa 2 de 4", "Detalhes", "Próxima: Formato", "Todas as etapas"]));
  expect(tree.root.findAll((node) => node.props.accessibilityRole === "progressbar")).toHaveLength(0);
  const toggle = tree.root.findAll((node) => node.props.accessibilityRole === "button" && node.props.accessibilityState?.expanded === false)[0];
  act(() => toggle.props.onPress());
  const goal = tree.root.findAll((node) => node.props.accessibilityLabel === "Objetivo, concluída" && node.props.onPress)[0];
  act(() => goal.props.onPress());
  expect(changes).toEqual(["a"]);
  act(() => { tree.update(<RefyProvider><WizardStepper variant="horizontal" steps={steps} current="c" /></RefyProvider>); });
  const review = tree.root.findAll((node) => node.props.accessibilityLabel === "Revisão, indisponível" && node.props.accessibilityState)[0];
  expect(review.props.accessibilityState.disabled).toBe(true);
});

test("ModifierGroup troca no rádio, trava esgotada, abre o grupo de dentro, conta grátis e as regras são cópia idêntica da web", () => {
  const { ModifierGroup, modifierRule, modifiersPrice, validateModifiers } = require("../src");
  const { readFileSync } = require("node:fs");
  const { join } = require("node:path");
  expect(readFileSync(join(__dirname, "../src/pure/modifiers.ts"), "utf8")).toBe(readFileSync(join(__dirname, "../../../src/components/ModifierGroup/modifiers.ts"), "utf8"));
  expect(modifierRule({ min: 1, max: 1 })).toBe("Obrigatório · escolha 1");
  expect(modifierRule({ max: 2, freeCount: 1 })).toBe("Escolha até 2 · 1 grátis");
  expect(modifierRule({})).toBe("Opcional");
  const side = {
    id: "side",
    label: "Acompanhamento",
    min: 1,
    max: 1,
    options: [
      { id: "salada", label: "Salada" },
      { id: "fritas", label: "Fritas", price: 0, groups: [{ id: "molho", label: "Molho", min: 1, max: 1, options: [{ id: "ketchup", label: "Ketchup" }, { id: "picante", label: "Picante", price: 2 }] }] },
      { id: "aneis", label: "Anéis de cebola", price: 6, soldOut: true },
    ],
  };
  const changes: object[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><ModifierGroup {...side} onChange={(v: object) => changes.push(v)} /></RefyProvider>); });
  const radios = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "radio");
  expect(radios().map((r) => r.props.accessibilityLabel)).toEqual(["Salada", "Fritas", "Anéis de cebola, + R$\u00a06,00, esgotado"]);
  expect(radios()[2].props.accessibilityState.disabled).toBe(true);
  act(() => { radios()[2].props.onClick({}); });
  expect(changes).toEqual([]);
  act(() => { radios()[1].props.onClick({}); });
  expect(changes).toEqual([{ fritas: 1 }]);
  // O grupo de dentro abriu: mais dois rádios; escolher salada apaga o molho junto.
  expect(radios().map((r) => r.props.accessibilityLabel)).toContain("Picante, + R$\u00a02,00");
  act(() => { radios().find((r) => r.props.accessibilityLabel === "Picante, + R$\u00a02,00")!.props.onClick({}); });
  expect(changes.at(-1)).toEqual({ fritas: 1, picante: 1 });
  act(() => { radios()[0].props.onClick({}); });
  expect(changes.at(-1)).toEqual({ salada: 1 });
  expect(validateModifiers([side], { fritas: 1 }).map((i: { groupId: string }) => i.groupId)).toEqual(["molho"]);
  const sauces = { id: "s", label: "Molhos", max: 4, freeCount: 2, options: [{ id: "a", label: "A", price: 1, max: 2 }, { id: "b", label: "B", price: 2, max: 2 }] };
  expect(modifiersPrice([sauces], { a: 2, b: 2 })).toBe(4);
  act(() => { tree.update(<RefyProvider><ModifierGroup {...sauces} /></RefyProvider>); });
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "adjustable").length + tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button").length).toBeGreaterThan(0);
  act(() => { tree.unmount(); });
});

test("Timer conta pelo relógio, avisa início, pausa e fim, e marca voltas", () => {
  jest.useFakeTimers({ now: new Date("2026-12-24T15:00:00Z") });
  const { Timer, timerDuration } = require("../src");
  const { AccessibilityInfo, AppState } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  let appState: (state: string) => void = () => {};
  jest.spyOn(AppState, "addEventListener").mockImplementation((...args: unknown[]) => { appState = args[1] as (state: string) => void; return { remove: () => {} }; });
  const finished: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Timer label="Foco" mode="countdown" duration={61_000} onFinish={() => finished.push("fim")} /></RefyProvider>); });
  const timer = () => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "timer");
  const texts = () => tree.root.findAllByType(Text).map((n) => n.props.children);
  const { Button } = require("../src");
  const press = (label: string) => act(() => { tree.root.findAllByType(Button).find((b) => b.props.children === label)!.props.onPress(); });
  expect(texts()).toContain("01:01");
  expect(timer().props.accessibilityLabel).toBe("Foco, faltam 2 minutos");
  press("Iniciar");
  expect(announce).toHaveBeenLastCalledWith("Foco iniciado");
  // Em segundo plano o relógio continua: ao voltar, o tempo vem do relógio, não dos tiques.
  act(() => { appState("background"); jest.setSystemTime(Date.now() + 30_000); appState("active"); });
  expect(texts()).toContain("00:31");
  press("Pausar");
  expect(announce).toHaveBeenLastCalledWith("Foco pausado, faltam 31 segundos");
  press("Retomar");
  act(() => { jest.advanceTimersByTime(31_000); });
  expect(texts()).toContain("00:00");
  expect(finished).toEqual(["fim"]);
  expect(announce).toHaveBeenLastCalledWith("Foco: o tempo acabou");
  expect(timerDuration(3_725_000, "stopwatch")).toBe("1 hora e 2 minutos");
  act(() => { tree.update(<RefyProvider><Timer label="Treino" laps defaultRunning /></RefyProvider>); });
  act(() => { tree.unmount(); });
  jest.restoreAllMocks();
  jest.useRealTimers();
});

test("DateInput confere a data por partes, aceita colar e não apaga o que se digita quando o pai devolve null", () => {
  const { DateInput } = require("../src");
  const seen: (string | null)[] = [];
  function Controlled() {
    const [value, setValue] = require("react").useState(null as string | null);
    return <DateInput label="Data de nascimento" value={value} onChange={(v: string | null) => { seen.push(v); setValue(v); }} max="2008-12-24" />;
  }
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Controlled /></RefyProvider>); });
  const fields = () => tree.root.findAllByType(TextInput);
  expect(fields().map((f) => f.props.accessibilityLabel)).toEqual(["Data de nascimento, Dia", "Data de nascimento, Mês", "Data de nascimento, Ano"]);
  act(() => { fields()[0].props.onChangeText("31"); });
  act(() => { fields()[1].props.onChangeText("02"); });
  act(() => { fields()[2].props.onChangeText("2000"); });
  // 31/02 não existe: o pai recebe null e devolve null, e os dígitos ficam.
  expect(fields().map((f) => f.props.value)).toEqual(["31", "02", "2000"]);
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "Essa data não existe")).toBe(true);
  act(() => { fields()[0].props.onChangeText("29"); });
  expect(seen[seen.length - 1]).toBe("2000-02-29");
  act(() => { fields()[0].props.onChangeText("01/01/2010"); });
  expect(fields().map((f) => f.props.value)).toEqual(["01", "01", "2010"]);
  expect(tree.root.findAllByType(Text).some((n) => n.props.children === "Digite uma data até 24/12/2008")).toBe(true);
  act(() => { tree.unmount(); });
});

test("a conta do Timer, do DateInput, do SignaturePad, do JsonTreeView e do Ticket é a mesma da web", () => {
  const { readFileSync } = require("node:fs");
  const { join } = require("node:path");
  for (const [mine, web] of [["timerClock", "Timer/timerClock"], ["dateParts", "DateInput/dateParts"], ["signature", "SignaturePad/signature"], ["jsonTree", "JsonTreeView/jsonTree"], ["ticketData", "Ticket/ticketData"], ["referenceLimits", "ReferenceRange/referenceLimits"]]) {
    expect(readFileSync(join(__dirname, `../src/pure/${mine}.ts`), "utf8")).toBe(readFileSync(join(__dirname, `../../../src/components/${web}.ts`), "utf8"));
  }
});

test("SignaturePad desenha com o dedo, desfaz, limpa e aceita o nome digitado com o mesmo valor", () => {
  const { SignaturePad, signatureToSvg } = require("../src");
  const values: unknown[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><SignaturePad label="Assinatura" signer="Ana Souza" onChange={(v: unknown) => values.push(v)} /></RefyProvider>); });
  const pad = () => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "image");
  expect(pad().props.accessibilityLabel).toBe("Assinatura. Vazia");
  const touch = (x: number, y: number) => ({ nativeEvent: { locationX: x, locationY: y } });
  act(() => { pad().props.onLayout({ nativeEvent: { layout: { width: 300, height: 100, x: 0, y: 0 } } }); });
  act(() => {
    pad().props.onResponderGrant(touch(30, 70));
    pad().props.onResponderMove(touch(90, 40));
    pad().props.onResponderMove(touch(150, 70));
    pad().props.onResponderRelease(touch(150, 70));
  });
  expect(values[values.length - 1]).toEqual({ kind: "drawn", strokes: [[[60, 140], [180, 80], [300, 140]]] });
  expect(pad().props.accessibilityLabel).toBe("Assinatura. Assinada");
  expect(signatureToSvg(values[values.length - 1])).toContain('<path d="M60 140');
  act(() => { tree.root.findAll((n) => n.props.children === "Desfazer" && typeof n.props.onPress === "function")[0].props.onPress(); });
  expect(values[values.length - 1]).toBe(null);
  act(() => { tree.root.findAll((n) => n.props.accessibilityRole === "button" && n.props.accessibilityState?.selected === false && typeof n.props.onPress === "function")[0].props.onPress(); });
  const { TextInput: Field } = require("react-native");
  act(() => { tree.root.findByType(Field).props.onChangeText("Ana Souza"); });
  expect(values[values.length - 1]).toEqual({ kind: "typed", text: "Ana Souza" });
  expect(pad().props.accessibilityLabel).toBe("Assinatura. Assinada como Ana Souza");
  act(() => { tree.unmount(); });
});

test("Input copiável mostra Copiado por 2 s e avisa o leitor de tela", () => {
  jest.useFakeTimers();
  const { Input } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  const copied: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><Input label="Pix copia e cola" value="00020126580014br.gov.bcb.pix" editable={false} copyable onCopy={(v: string) => copied.push(v)} /></RefyProvider>); });
  const button = () => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  const visible = () => tree.root.findAllByType(Text).some((n) => n.props.children === "Copiado");
  expect(button().props.accessibilityLabel).toBe("Copiar Pix copia e cola");
  act(() => { button().props.onClick({}); });
  expect(copied).toEqual(["00020126580014br.gov.bcb.pix"]);
  expect(announce).toHaveBeenLastCalledWith("Copiado");
  expect(visible()).toBe(true);
  act(() => { jest.advanceTimersByTime(1500); });
  act(() => { button().props.onClick({}); });
  act(() => { jest.advanceTimersByTime(1500); });
  // Copiar de novo recomeçou os 2 s.
  expect(visible()).toBe(true);
  act(() => { jest.advanceTimersByTime(600); });
  expect(visible()).toBe(false);
  act(() => { tree.unmount(); });
  jest.useRealTimers();
});

test("JsonTreeView mostra chave e valor, abre o primeiro nível e copia o caminho com onCopy", () => {
  jest.useFakeTimers();
  const { JsonTreeView } = require("../src");
  const { AccessibilityInfo } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  const picked: [string, unknown][] = [];
  const copied: string[] = [];
  const data = { order: { number: 1187, "tax-id": null, items: [{ sku: "TS-001" }] }, tags: [], "a.b": "x" };
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><JsonTreeView label="Pedido" data={data} rootName="event" onSelect={(p: string, v: unknown) => picked.push([p, v])} onCopy={(p: string) => copied.push(p)} /></RefyProvider>); });
  const rows = () => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && typeof n.props.accessibilityLabel === "string" && n.props.accessibilityLabel.includes("nível"));
  const row = (start: string) => rows().find((n) => n.props.accessibilityLabel.startsWith(start))!;
  expect(rows().map((n) => n.props.accessibilityLabel)).toEqual([
    "order, {3 chaves}, nível 1, 1 de 3",
    "number, 1187, nível 2, 1 de 3",
    "tax-id, null, nível 2, 2 de 3",
    "items, [1 item], nível 2, 3 de 3",
    "tags, [], nível 1, 2 de 3",
    "a.b, \"x\", nível 1, 3 de 3",
  ]);
  act(() => { row("tax-id").props.onClick({}); });
  expect(picked[picked.length - 1]).toEqual(["event.order[\"tax-id\"]", null]);
  act(() => { row("a.b").props.onClick({}); });
  expect(picked[picked.length - 1]).toEqual(["event[\"a.b\"]", "x"]);
  const copy = () => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button" && !String(n.props.accessibilityLabel ?? "").includes("nível"));
  act(() => { copy().props.onClick({}); });
  expect(copied).toEqual(["event[\"a.b\"]"]);
  expect(announce).toHaveBeenLastCalledWith("Caminho event[\"a.b\"] copiado");
  act(() => { tree.unmount(); });
  announce.mockRestore();
  jest.useRealTimers();
});

test("VideoCall mostra quem é quem, troca microfone e câmera pelo app e anuncia a reconexão", () => {
  const { VideoCall } = require("../src");
  const { AccessibilityInfo, View } = require("react-native");
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
  const calls: unknown[] = [];
  const people = [
    { id: "dr", name: "Clara Mendes", cameraOff: true, muted: true, video: <View testID="remote-video" /> },
    { id: "me", name: "Rui Tavares", isSelf: true, video: <View testID="self-video" /> },
  ];
  const props = { participants: people, micOn: true, cameraOn: true, onToggleMic: (v: boolean) => calls.push(["mic", v]), onToggleCamera: (v: boolean) => calls.push(["cam", v]), onLeave: () => calls.push("leave") };
  let tree!: ReturnType<typeof create>;
  act(() => { tree = create(<RefyProvider><VideoCall {...props} /></RefyProvider>); });
  const labelled = (label: string) => tree.root.findAll((n) => typeof n.type === "string" && n.props.accessibilityLabel === label);
  expect(labelled("Clara Mendes, Câmera desligada, Microfone desligado")).toHaveLength(1);
  expect(labelled("Rui Tavares (você)")).toHaveLength(1);
  // Câmera desligada: as iniciais aparecem e o vídeo continua montado (o áudio vem nele).
  expect(tree.root.findAll((n) => typeof n.type === "string" && n.props.testID === "remote-video")).toHaveLength(1);
  expect(tree.root.findAll((n) => n.type === Text && n.props.children === "CM").length).toBeGreaterThan(0);
  const mic = labelled("Microfone")[0];
  expect(mic.props.accessibilityRole).toBe("togglebutton");
  expect(mic.props.accessibilityState).toEqual({ checked: true });
  act(() => { mic.props.onClick?.({}) ?? mic.props.onPress?.({}); });
  act(() => { labelled("Câmera")[0].props.onClick?.({}) ?? labelled("Câmera")[0].props.onPress?.({}); });
  act(() => { labelled("Sair da chamada")[0].props.onClick?.({}) ?? labelled("Sair da chamada")[0].props.onPress?.({}); });
  expect(calls).toEqual([["mic", false], ["cam", false], "leave"]);
  expect(labelled("Trocar câmera")).toHaveLength(0);

  act(() => { tree.update(<RefyProvider><VideoCall {...props} micOn={false} state="reconnecting" onSwitchCamera={() => {}} /></RefyProvider>); });
  expect(labelled("Microfone")[0].props.accessibilityState).toEqual({ checked: false });
  expect(labelled("Rui Tavares (você), Microfone desligado")).toHaveLength(1);
  expect(labelled("Trocar câmera")).toHaveLength(1);
  expect(announce).toHaveBeenCalledWith("A conexão caiu. Reconectando…");

  act(() => { tree.update(<RefyProvider><VideoCall {...props} state="ended" /></RefyProvider>); });
  expect(announce).toHaveBeenCalledWith("Chamada encerrada");
  expect(labelled("Sair da chamada")).toHaveLength(0);
  expect(tree.root.findAll((n) => n.type === Text && n.props.children === "Chamada encerrada")).toHaveLength(1);

  act(() => { tree.update(<RefyProvider><VideoCall {...props} state="preview" /></RefyProvider>); });
  expect(labelled("Sair da chamada")).toHaveLength(0);
  act(() => { tree.unmount(); });
});

test("Ticket: hora no fuso de cada lugar, hora mudada com as duas, campo vazio some e selo de necessidade por último", () => {
  const { Ticket } = require("../src");
  const pressed: string[] = [];
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(
      <RefyProvider>
        <Ticket
          header={{ name: "Vela Airways" }}
          title="Voo VL 482"
          from={{ code: "PCL", city: "Porto Claro", timeZone: "America/Sao_Paulo" }}
          to={{ code: "VNT", city: "Vale Norte", timeZone: "America/Manaus" }}
          times={[
            { label: "Embarque", scheduled: "2027-03-14T07:20:00-03:00", current: "2027-03-14T08:05:00-03:00" },
            { label: "Partida", scheduled: "2027-03-14T08:00:00-03:00", current: "2027-03-14T08:00:00-03:00" },
            { label: "Chegada", scheduled: "2027-03-14T11:30:00-03:00", place: "to" },
          ]}
          fields={[{ label: "Portão", value: "12", emphasis: true }, { label: "Terminal", value: " " }, { label: "Assento", value: 0 }]}
          badges={[{ label: "Cadeira de rodas", assistance: true }, { label: "Econômica" }]}
          status="delayed"
          actions={[{ label: "Adicionar à carteira", onClick: () => pressed.push("wallet") }]}
        />
      </RefyProvider>,
    );
  });
  const texts = tree.root.findAll((n) => typeof n.type === "string" && typeof n.props.children === "string").map((n) => n.props.children as string);
  expect(texts).toEqual(expect.arrayContaining(["Atrasado", "Vela Airways", "07:20", "08:05", "08:00", "10:30", "12", "0"]));
  expect(texts).not.toContain("Terminal");
  expect(texts.indexOf("Econômica")).toBeLessThan(texts.indexOf("Cadeira de rodas"));
  expect(tree.root.findAll((n) => n.props.accessibilityLabel === "era 07:20, agora 08:05").length).toBeGreaterThan(0);
  expect(tree.root.findAll((n) => n.props.accessibilityLabel === "De Porto Claro (PCL) para Vale Norte (VNT)").length).toBeGreaterThan(0);
  const wallet = tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "button");
  act(() => { wallet.props.onClick({}); });
  expect(pressed).toEqual(["wallet"]);
  act(() => { tree.unmount(); });
  // Código de imagem sem src e sem texto não abre o canhoto vazio.
  const Svg = require("react-native-svg").default;
  act(() => { tree = create(<RefyProvider><Ticket title="Show" code={{ type: "aztec", value: "x" }} /></RefyProvider>); });
  expect(tree.root.findAllByType(Svg)).toHaveLength(0);
  act(() => { tree.update(<RefyProvider><Ticket title="Show" code={{ type: "aztec", value: "x", alternateText: "X 1" }} /></RefyProvider>); });
  expect(tree.root.findAllByType(Svg)).toHaveLength(1);
  act(() => { tree.unmount(); });
});

test("ReferenceRange dá o status pelos limites, prende o valor na ponta e fala tudo num elemento só", () => {
  const { ReferenceRange, referenceStatus } = require("../src");
  const limits = { low: 70, high: 99, criticalLow: 40, criticalHigh: 400 };
  expect([40, 41, 70, 99, 100, 400].map((v) => referenceStatus(v, limits))).toEqual(["criticalLow", "low", "normal", "normal", "high", "criticalHigh"]);
  let tree!: ReturnType<typeof create>;
  const meter = () => tree.root.find((n) => typeof n.type === "string" && n.props.accessibilityRole === "progressbar");
  act(() => { tree = create(<RefyProvider><ReferenceRange label="Glicose" value={105.5} unit="mg/dL" low={70} high={99} formatOptions={{ maximumFractionDigits: 1 }} /></RefyProvider>); });
  expect(meter().props.accessibilityLabel).toBe("Glicose");
  expect(meter().props.accessibilityValue).toEqual({ min: 41, max: 128, now: 105.5, text: "105,5 mg/dL, Alto. Normal: 70 a 99 mg/dL" });
  expect(tree.root.findAll((n) => n.props.children === "Alto").length).toBeGreaterThan(0);
  act(() => { tree.update(<RefyProvider><ReferenceRange label="Triglicerídeos" value={920} unit="mg/dL" low={0} high={150} max={400} /></RefyProvider>); });
  expect(meter().props.accessibilityValue).toEqual({ min: 0, max: 400, now: 400, text: "920 mg/dL, acima do fim da escala, Alto. Normal: 0 a 150 mg/dL" });
  act(() => { tree.update(<RefyProvider><ReferenceRange label="A1c" value={5.9} unit="%" low={4} high={5.6} status="normal" /></RefyProvider>); });
  expect(meter().props.accessibilityValue.text).toBe("5,9 %, Normal. Normal: 4 a 5,6 %");
});
