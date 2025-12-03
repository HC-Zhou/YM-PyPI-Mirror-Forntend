declare namespace API {
  type BaseResponseBoolean = {
    code?: number;
    data?: boolean;
    message?: string;
  };

  type BaseResponseLoginUserVO = {
    code?: number;
    data?: LoginUserVO;
    message?: string;
  };

  type BaseResponsePagePackageMirror = {
    code?: number;
    data?: PagePackageMirror;
    message?: string;
  };

  type BaseResponseString = {
    code?: number;
    data?: string;
    message?: string;
  };

  type deleteOneParams = {
    id: number;
  };

  type LoginUserVO = {
    id?: number;
    userName?: string;
    userAvatar?: string;
    userProfile?: string;
    userRole?: string;
    createTime?: string;
    updateTime?: string;
    token?: string;
  };

  type PackageMirror = {
    id?: number;
    packageName?: string;
    version?: string;
    status?: number;
    summary?: string;
    description?: string;
    descriptionContentType?: string;
    homePage?: string;
    projectUrl?: string;
    releaseUrl?: string;
    requiresPython?: string;
    licenseName?: string;
    author?: string;
    authorEmail?: string;
    maintainer?: string;
    maintainerEmail?: string;
    infoJson?: string;
    manualAudit?: number;
    auditLabel?: number;
    mirrorTime?: string;
    updateTime?: string;
  };

  type PagePackageMirror = {
    records?: PackageMirror[];
    pageNumber?: number;
    pageSize?: number;
    totalPage?: number;
    totalRow?: number;
    optimizeCountQuery?: boolean;
  };

  type pagePackagesParams = {
    pageNo?: number;
    pageSize?: number;
    packageName?: string;
    version?: string;
    status?: number;
    auditLabel?: number;
    manualAudit?: number;
    sortBy?: string;
    ase?: boolean;
  };

  type updateIntervalParams = {
    minutes: number;
  };

  type UpdatePackageMirrorRequest = {
    id?: number;
    packageName?: string;
    version?: string;
    status?: number;
    manualAudit?: number;
    auditLabel?: number;
  };

  type UserLoginRequest = {
    userAccount?: string;
    userPassword?: string;
  };
}
