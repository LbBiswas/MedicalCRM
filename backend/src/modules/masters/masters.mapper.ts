export function mapMaster(master: {
  id: string;
  hospitalId: string | null;
  commonTypeDesc: string;
  commonCode: string;
  commonDesc: string;
  parentCommonCode: string | null;
  commonSrlNo: number;
  editable: boolean;
  active: boolean;
  metadata: unknown;
}) {
  return {
    id: master.id,
    hospitalId: master.hospitalId,
    commonTypeDesc: master.commonTypeDesc,
    commonCode: master.commonCode,
    commonDesc: master.commonDesc,
    parentCommonCode: master.parentCommonCode,
    commonSrlNo: master.commonSrlNo,
    editable: master.editable,
    active: master.active,
    metadata: master.metadata
  };
}
