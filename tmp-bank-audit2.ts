import { SCALE_LIST_FOR_EXAM, scales } from './client/src/data/scales';

const list = SCALE_LIST_FOR_EXAM as any[];
const noQ = list.filter((s) => s.noQuestions);
const withQ = list.filter((s) => !s.noQuestions);
console.log('SCALE_LIST_FOR_EXAM', list.length, '有题本', withQ.length, '无题本', noQ.length);
console.log('无题本清单:');
console.log(noQ.map((s) => `${s.key}|${s.name}|${s.category ?? ''}`).join('\n'));

const notInList = Object.keys(scales).filter((k) => !list.some((s) => s.key === k));
console.log('scales 里有、列表里没有:', notInList.length, notInList.join(','));
