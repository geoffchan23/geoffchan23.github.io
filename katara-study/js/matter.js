// Katara's science quiz: Matter. Definitions copied word for word from her vocabulary sheet,
// because the quiz is "matching with exact definitions from the page".

export const WORDS = [
  { id: 'm-pure', n: 1, word: 'Pure substance', def: 'A substance that has identical particles. They can be elements or compounds.',
    tip: '"Pure" = all the same. Every particle is identical, like pure gold or pure water.' },
  { id: 'm-mixture', n: 2, word: 'Mixture', def: 'A substance that has different particles.',
    tip: 'Mixed = different things together, like trail mix.' },
  { id: 'm-matter', n: 3, word: 'Matter', def: 'Anything that has mass or takes up space.',
    tip: 'If it has mass or takes up space, it\'s matter: your desk, water, even air.' },
  { id: 'm-dissolve', n: 4, word: 'Dissolve', def: 'A process of a substance being fully mixed together.',
    tip: 'Sugar in tea "disappears" because it dissolves: it gets fully mixed in.' },
  { id: 'm-hetero', n: 5, word: 'Heterogeneous mixture (mechanical mixture)', def: 'A mixture where you can see all the different parts that have not dissolved.',
    tip: '"Hetero" = different. You CAN see the different parts, like cereal and milk.' },
  { id: 'm-homo', n: 6, word: 'Homogeneous mixture (solution)', def: 'A mixture where you cannot see all the different parts that have dissolved.',
    tip: '"Homo" = same. It looks the same all the way through, like salt water.' },
  { id: 'm-solute', n: 7, word: 'Solute', def: 'The portion of a solution that dissolves into a solvent and makes up a smaller proportion of a solution.',
    tip: 'The solute is the SMALL part that gets dissolved, like the sugar in lemonade.' },
  { id: 'm-solvent', n: 8, word: 'Solvent', def: 'The part of a solution that dissolves the other components. It is the largest part of a solution.',
    tip: 'The solvent does the dissolving and is the BIGGEST part, like the water in lemonade.' },
  { id: 'm-soluble', n: 9, word: 'Soluble', def: 'When the solutes are able to dissolve in the solvent.',
    tip: 'Soluble = able to dissolve. Sugar is soluble in water; sand is not.' },
];
export const BY = Object.fromEntries(WORDS.map(w => [w.id, w]));

// The Matter Flowchart from her notes. Each question has a yes branch and a no branch.
// On the quiz the teacher takes away the yes's and no's and mixes them up.
export const FLOW = {
  start: 'Matter',
  q: [
    { id: 'f-separate', text: 'Can it be physically separated?', yes: 'Mixture', no: 'Pure substance', next: { Mixture: 'f-uniform', 'Pure substance': 'f-decompose' } },
    { id: 'f-uniform', text: 'Is the composition uniform?', yes: 'Homogeneous mixture (solution)', no: 'Heterogeneous mixture' },
    { id: 'f-decompose', text: 'Can it be chemically decomposed?', yes: 'Compound', no: 'Element' },
  ],
};
export const FLOW_TIPS = {
  'f-separate': 'Mixtures CAN be separated physically (like picking raisins out of trail mix). Pure substances can\'t.',
  'f-uniform': 'Uniform = the same all the way through. Yes → homogeneous (solution). No → heterogeneous.',
  'f-decompose': 'A compound CAN be broken down chemically into elements (water → hydrogen + oxygen). An element can\'t.',
};
export const FLOW_IDS = FLOW.q.map(q => q.id);
export const FLOW_NAMES = { 'f-separate': 'Can it be physically separated?', 'f-uniform': 'Is the composition uniform?', 'f-decompose': 'Can it be chemically decomposed?' };
export const BOXES = ['Mixture', 'Pure substance', 'Homogeneous mixture (solution)', 'Heterogeneous mixture', 'Compound', 'Element'];
