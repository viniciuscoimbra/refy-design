// LessonPath no celular: passo nomeado, estado, atual controlado, concluído reabre e bloqueado não.
import type React from "react";
import { act, create } from "react-test-renderer";
import { RefyProvider, LessonPath } from "../src";
import type { LessonUnit } from "../src";

const render = (node: React.ReactElement) => { let tree!: ReturnType<typeof create>; act(() => { tree = create(<RefyProvider>{node}</RefyProvider>); }); return tree; };
const units: LessonUnit[] = [{
  id: "u1", title: "Unit 1", steps: [
    { id: "a", label: "Greetings", kind: "lesson", status: "done" },
    { id: "b", label: "Menu", kind: "practice", status: "current" },
    { id: "c", label: "Test", kind: "test", status: "locked" },
  ],
}];
// O primeiro nó com o rótulo é o Pressable; os de baixo repetem as props.
const steps = (tree: ReturnType<typeof create>) => {
  const seen = new Set<string>();
  return tree.root.findAll((n) => typeof n.props.accessibilityLabel === "string" && /de 3/.test(n.props.accessibilityLabel) && typeof n.props.onPress === "function")
    .filter((n) => !seen.has(n.props.accessibilityLabel) && !!seen.add(n.props.accessibilityLabel));
};

test("LessonPath: cada passo diz tipo, posição, estado e nome", () => {
  const labels = steps(render(<LessonPath units={units} />)).map((n) => n.props.accessibilityLabel);
  expect(labels).toEqual(["Lição 1 de 3, concluída: Greetings", "Prática 2 de 3, atual: Menu", "Teste 3 de 3, bloqueada: Test"]);
});

test("LessonPath: current controlado manda no passo atual; concluído reabre e bloqueado não chama", () => {
  const onStepSelect = jest.fn();
  const tree = render(<LessonPath units={units} current="a" onStepSelect={onStepSelect} />);
  const [a, b, c] = steps(tree);
  expect(a.props.accessibilityState).toEqual({ disabled: false, selected: true });
  expect(b.props.accessibilityLabel).toBe("Prática 2 de 3, disponível: Menu");
  expect(c.props.disabled).toBe(true);
  act(() => { a.props.onPress(); });
  expect(onStepSelect).toHaveBeenCalledTimes(1);
  expect(onStepSelect.mock.calls[0][0].id).toBe("a");
});

test("LessonPath: current num passo bloqueado não o abre, e o nível entra no nome do passo", () => {
  const leveled: LessonUnit[] = [{ ...units[0], steps: units[0].steps.map((s) => (s.id === "a" ? { ...s, level: "Familiar" } : s)) }];
  const tree = render(<LessonPath units={leveled} current="c" />);
  const [a, , c] = steps(tree);
  expect(a.props.accessibilityLabel).toBe("Lição 1 de 3, concluída: Greetings, Familiar");
  expect(c.props.accessibilityLabel).toBe("Teste 3 de 3, bloqueada: Test");
  expect(c.props.accessibilityState).toEqual({ disabled: true, selected: false });
});

// O botão de voltar só aparece para um passo atual que existe e não está bloqueado. Todos os nós
// recebem a mesma medida de 1000 pontos abaixo; a área visível tem 100 e está no topo.
const placeFarBelow = (tree: ReturnType<typeof create>) => {
  const scroller = tree.root.find((n) => typeof n.props.onScroll === "function");
  act(() => {
    tree.root.findAll((n) => typeof n.props.onLayout === "function" && n !== scroller).forEach((n) => n.props.onLayout({ nativeEvent: { layout: { x: 0, y: 1000, width: 300, height: 64 } } }));
    scroller.props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 100 } } });
    scroller.props.onScroll({ nativeEvent: { contentOffset: { x: 0, y: 0 } } });
  });
};
const showsResume = (tree: ReturnType<typeof create>) => JSON.stringify(tree.toJSON()).includes('"accessibilityLabel":"Voltar para onde parei"');

test("LessonPath: o botão de voltar aparece para o atual fora da tela, mas não para current num passo bloqueado", () => {
  const open = render(<LessonPath units={units} current="b" />);
  placeFarBelow(open);
  expect(showsResume(open)).toBe(true);
  const locked = render(<LessonPath units={units} current="c" />);
  placeFarBelow(locked);
  expect(showsResume(locked)).toBe(false);
});
