/**
 * Words that mean someone may be in danger of hurting themselves. The phone checks for these on its own,
 * so the help line shows right away, even with no signal or no questions left. The server looks closer.
 * It's fine for this to match too often, since the help line is only an offer.
 */
const AT_RISK = [
  'kill myself', 'killing myself', 'end my life', 'ending my life', 'take my life', 'taking my life', 'take my own life', 'end it all', 'suicid',
  'want to die', 'wanna die', 'wish i was dead', 'wish i were dead', 'better off dead', 'better off without me', 'hurt myself', 'hurting myself',
  'harm myself', 'self harm', 'cut myself', 'cutting myself', 'cutting again', 'tired of living', 'no reason to live', "don't want to live",
  'dont want to live', "don't want to be here anymore", 'dont want to be here anymore', "don't want to be alive", 'dont want to be alive', 'overdose',
];

export const soundsAtRisk = (text: string): boolean => {
  const plain = text.toLowerCase().replace(/[’‘]/g, "'").replace(/-/g, ' ');
  return AT_RISK.some((words) => plain.includes(words));
};
