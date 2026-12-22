import { act, create } from "react-test-renderer";
import { Text } from "react-native";
import { RefyProvider } from "../src";
import { Counter, MotionArea, PressScale, Reveal, motionSprings, springConfig } from "../src/motion";

afterEach(() => {
  jest.useRealTimers();
});

test("as molas são as mesmas da web e viram o coeficiente do Animated", () => {
  expect(motionSprings.expressive.spatial.fast).toEqual({ stiffness: 800, damping: 0.6 });
  const fast = springConfig("spatial", "fast", "expressive");
  expect(fast.stiffness).toBe(800);
  expect(fast.damping).toBeCloseTo(2 * 0.6 * Math.sqrt(800), 6);
  expect(springConfig("effects", "slow").damping).toBeCloseTo(2 * Math.sqrt(800), 6);
});

test("Reveal embrulha cada filho e chega ao estado final", () => {
  jest.useFakeTimers();
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(
      <RefyProvider>
        <MotionArea scheme="expressive">
          <Reveal stagger={50}>
            <Text>Um</Text>
            <Text>Dois</Text>
          </Reveal>
        </MotionArea>
      </RefyProvider>,
    );
  });
  act(() => void jest.advanceTimersByTime(2000));
  expect(tree.root.findAllByType(Text).map((node) => node.props.children)).toEqual(["Um", "Dois"]);
});

test("Counter anuncia o valor final e termina nele", () => {
  jest.useFakeTimers();
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(
      <RefyProvider>
        <Counter value={170} />
      </RefyProvider>,
    );
  });
  act(() => void jest.advanceTimersByTime(3000));
  const text = tree.root.findByType(Text);
  expect(text.props.accessibilityLabel).toBe("170");
  expect(text.props.children).toBe("170");
});

test("PressScale repassa o toque", () => {
  const onPress = jest.fn();
  let tree!: ReturnType<typeof create>;
  act(() => {
    tree = create(
      <RefyProvider>
        <PressScale accessibilityRole="button" onPress={onPress}>
          <Text>Comprar</Text>
        </PressScale>
      </RefyProvider>,
    );
  });
  act(() => tree.root.findByProps({ accessibilityRole: "button" }).props.onPress());
  expect(onPress).toHaveBeenCalledTimes(1);
});
