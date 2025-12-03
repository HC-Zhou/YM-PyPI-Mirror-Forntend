// @ts-ignore
/* eslint-disable */
import { request } from "@umijs/max";

/** 此处后端没有提供注释 DELETE /packageMirror/delete */
export async function deleteBatch(
  body: number[],
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseString>("/api/packageMirror/delete", {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    data: body,
    ...(options || {}),
  });
}

/** 此处后端没有提供注释 DELETE /packageMirror/delete/${param0} */
export async function deleteOne(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.deleteOneParams,
  options?: { [key: string]: any }
) {
  const { id: param0, ...queryParams } = params;
  return request<API.BaseResponseString>(`"/api/packageMirror/delete/${param0}`, {
    method: "DELETE",
    params: { ...queryParams },
    ...(options || {}),
  });
}

/** 此处后端没有提供注释 GET /packageMirror/page */
export async function pagePackages(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.pagePackagesParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponsePagePackageMirror>("/api/packageMirror/page", {
    method: "GET",
    params: {
      // pageNo has a default value: 1
      pageNo: "1",
      // pageSize has a default value: 10
      pageSize: "10",

      ...params,
    },
    ...(options || {}),
  });
}

/** 此处后端没有提供注释 POST /packageMirror/scheduler/interval */
export async function updateInterval(
  // 叠加生成的Param类型 (非body参数swagger默认没有生成对象)
  params: API.updateIntervalParams,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseString>("/api/packageMirror/scheduler/interval", {
    method: "POST",
    params: {
      ...params,
    },
    ...(options || {}),
  });
}

/** 此处后端没有提供注释 POST /packageMirror/update */
export async function updateOne(
  body: API.UpdatePackageMirrorRequest,
  options?: { [key: string]: any }
) {
  return request<API.BaseResponseString>("/api/packageMirror/update", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    data: body,
    ...(options || {}),
  });
}
