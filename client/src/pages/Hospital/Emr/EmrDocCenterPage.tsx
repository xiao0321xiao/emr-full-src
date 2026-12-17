import EmrWorkbenchPage from './EmrWorkbenchPage';

/**
 * 住院工作站 → 历史文书中心
 * 完全沿用住院工作台的编辑器页面：左侧「病历模板」换成历史文书列表，
 * 右侧「选择患者」保留、下方「该患者历史文书」整块让给患者列表；
 * 点左侧某份文书即在中间编辑器里打开继续编辑，不走跳转。
 */
export default function EmrDocCenterPage() {
  return <EmrWorkbenchPage historyMode />;
}
