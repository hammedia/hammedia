import { VRMExpression, VRMExpressionManager, VRMExpressionMorphTargetBind } from './engine/room-engine.js?v=smile-1';
// Proposed starting values, not measured performance coefficients.
function welcomeWeights(t, strength = 1) {
  const zero = { mouth: 0, cheek: 0, blink: 0 };
  if (!Number.isFinite(t) || t < 0 || t > 5) return zero;
  const clamp = x => Math.min(1, Math.max(0, x));
  const s = Number.isFinite(strength) ? clamp(strength) : 0;
  const smooth = (a, b) => {
    const x = clamp((t - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
  const envelope = (a, b, c, d) => smooth(a, b) * (1 - smooth(c, d));
  return {
    mouth: 0.28 * s * envelope(0.18, 1.0, 3.1, 5.0),
    cheek: 0.20 * s * envelope(0.38, 1.25, 3.05, 4.8),
    blink: 0.18 * s * envelope(0.55, 0.75, 0.75, 1.05)
  };
}

// Rising mouth-corner scores in Doyoon's tea greeting, sampled at 12 Hz (4.00–4.42s).
// Use only the rise. The courtyard encounter sets its own hold and return to the plant.
const mouthRise = [0.0, 0.0196, 0.0866, 0.2794, 0.7459, 1.0];
function smileOnset(time) {
  const position = Math.min(1, Math.max(0, (time - .20) / .72)) * (mouthRise.length - 1);
  const left = Math.min(mouthRise.length - 2, Math.floor(position));
  return mouthRise[left] + (mouthRise[left + 1] - mouthRise[left]) * (position - left);
}

const channels = [
  { name: 'SmileCorners', channel: 'mouth', gain: 2.9 },
  { name: 'CheekSmile', channel: 'cheek', gain: 3.1 },
  { name: 'SoftBlink', channel: 'blink', gain: 1 }
];

// The expression manager owns only the additive face targets, leaving the actor's body animation intact.
export function createDoyoonSmile(root) {
  const expressions = new VRMExpressionManager();
  const bound = [];
  for (const channel of channels) {
    const expression = new VRMExpression(channel.name);
    root.traverse(mesh => {
      const index = mesh.morphTargetDictionary?.[channel.name];
      if (!Number.isInteger(index) || !mesh.morphTargetInfluences) return;
      expression.addBind(new VRMExpressionMorphTargetBind({ primitives: [mesh], index, weight: 1 }));
    });
    if (!expression.binds.length) continue;
    expressions.registerExpression(expression);
    bound.push(channel);
  }
  return (seconds, strength = 1) => {
    const weights = welcomeWeights(seconds);
    if (seconds >= 0 && seconds < 1) weights.mouth = .28 * smileOnset(seconds);
    const amount = Number.isFinite(strength) ? Math.max(0, strength) : 0;
    for (const binding of bound) {
      expressions.setValue(binding.name, Math.min(1, weights[binding.channel] * binding.gain * amount));
    }
    expressions.update();
  };
}
