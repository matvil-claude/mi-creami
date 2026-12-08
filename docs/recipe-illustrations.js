const illustrated = new Set([
  'rec900025',
  'rec900017', 'rec900018', 'rec900019', 'rec900020', 'rec900021', 'rec900022', 'rec900023', 'rec900024',
  'rec900011', 'rec900012', 'rec900013', 'rec900014', 'rec900015', 'rec900016',
  'rec900009', 'rec900010', 'rec900001', 'rec900002', 'rec900003', 'rec900004', 'rec900005', 'rec900006',
  'rec900007', 'rec900008', 'rec3603', 'rec17322', 'rec3168', 'rec4141', 'rec3781', 'rec3453',
  'rec17327', 'rec3962', 'rec3543', 'rec3553', 'rec17309', 'rec17707', 'rec3175', 'rec4108',
  'rec6233', 'rec3667', 'rec3479', 'rec17459', 'rec17618', 'rec6402', 'rec17453', 'rec17777',
  'rec17484', 'rec17574', 'rec17788', 'rec17435', 'rec17822', 'rec3808', 'rec3817', 'rec17566',
  'rec17443', 'rec17494', 'rec17528', 'rec17659', 'rec17646', 'rec17502', 'rec17655', 'rec17381',
  'rec6586', 'rec17663', 'rec3436', 'rec3813', 'rec17426', 'rec17773', 'rec17317', 'rec4728',
  'rec17674', 'rec3182', 'rec17359', 'rec17755', 'rec17400', 'rec4810', 'rec3744', 'rec3160',
  'rec17761', 'rec17719', 'rec17613', 'rec17599', 'rec17797', 'rec17561', 'rec17595', 'rec3421',
  'rec17591', 'rec17467', 'rec17805', 'rec17525', 'rec17583', 'rec17694', 'rec17552', 'rec17778',
  'rec17712', 'rec17651', 'rec17513', 'rec17784', 'rec17392', 'rec17794', 'rec17747', 'rec17743',
  'rec17690', 'rec17637', 'rec17628', 'rec17633', 'rec17670', 'rec17603', 'rec17765', 'rec17474',
  'rec4997', 'rec17587', 'rec17522', 'rec17738', 'rec17622',
]);

export function illustrate(recipe) {
  if (!illustrated.has(recipe.id)) return recipe;
  const mode = recipe.program.startsWith('f-') || (!recipe.program && recipe.category === 'soft')
    ? ' · presentación en espiral' : '';
  return { ...recipe, photo: [recipe.id + '-serving.jpg', recipe.name + mode], generatedIllustration: true };
}
