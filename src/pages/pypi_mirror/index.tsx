import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined, ExclamationCircleOutlined,
  QuestionCircleOutlined,
  ReloadOutlined, SafetyCertificateOutlined
} from '@ant-design/icons';
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import {
  Button,
  Form,
  Input,
  message,
  Modal,
  Popconfirm,
  Select,
  Space,
  Tag,
} from 'antd';
import {
  deleteBatch,
  deleteOne,
  pagePackages,
  updateOne,
} from '@/services/mirror/packageMirrorController';
import dayjs from "dayjs";

const statusValueEnum = {
  0: { text: '待镜像', status: 'Processing' as const },
  1: { text: '已镜像', status: 'Success' as const },
  2: { text: '镜像失败', status: 'Error' as const },
};

const auditLabelValueEnum = {
  [-1]: { text: '未标记', status: 'Default' as const },
  0: { text: '良性', status: 'Default' as const },
  1: { text: '恶意', status: 'Warning' as const },
};

const manualAuditValueEnum = {
  0: { text: '待审核' },
  1: { text: '已审核' },
};

/** 统一处理 code / message 的小工具 */
function unwrapResponse<T>(res: any, defaultErrorMsg: string): T {
  if (res && typeof res === 'object' && res.code === undefined && res.data === undefined) {
    return res as T;
  }

  // 检查错误码
  const code = res?.code;
  if (code !== undefined && code !== null && code !== 0 && code !== '0') {
    throw new Error(res?.message || defaultErrorMsg);
  }

  // 返回data字段，如果data不存在则返回res本身
  return (res?.data !== undefined ? res.data : res) as T;
}

const PyPIMirrorPage: React.FC = () => {
  const actionRef = useRef<ActionType | undefined>(undefined);
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [auditUpdatingId] = useState<number>();
  const [deletingId, setDeletingId] = useState<number>();
  const [batchLoading, setBatchLoading] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<API.PackageMirror>();
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editForm] = Form.useForm<API.UpdatePackageMirrorRequest>();

  const handleDeleteSingle = async (id?: number) => {
    if (!id) {
      message.error('缺少主键，无法删除记录');
      return;
    }
    setDeletingId(id);
    try {
      const res = await deleteOne({ id });
      unwrapResponse<null>(res, '删除失败');
      message.success(res.message || '删除成功');
      setSelectedRowKeys((prev) => prev.filter((key) => key !== id));
      actionRef.current?.reloadAndRest?.();
    } catch (error: any) {
      message.error(error?.message || '删除失败');
    } finally {
      setDeletingId(undefined);
    }
  };

  const handleBatchDelete = async () => {
    if (!selectedRowKeys.length) {
      return;
    }
    setBatchLoading(true);
    try {
      const res = await deleteBatch(selectedRowKeys as number[]);
      unwrapResponse<null>(res, '批量删除失败');
      message.success(res.message || '批量删除成功');
      setSelectedRowKeys([]);
      actionRef.current?.reloadAndRest?.();
    } catch (error: any) {
      message.error(error?.message || '批量删除失败');
    } finally {
      setBatchLoading(false);
    }
  };

  const handleOpenEdit = (record: API.PackageMirror) => {
    setEditingRecord(record);
    setEditModalOpen(true);
  };

  const handleCloseEdit = () => {
    setEditModalOpen(false);
    setEditingRecord(undefined);
    editForm.resetFields();
  };

  useEffect(() => {
    if (editingRecord) {
      editForm.setFieldsValue({
        packageName: editingRecord.packageName,
        version: editingRecord.version,
        status: editingRecord.status,
        auditLabel: editingRecord.auditLabel,
        manualAudit: editingRecord.manualAudit,
      });
    }
  }, [editingRecord, editForm]);

  const handleSubmitEdit = async () => {
    if (!editingRecord?.id) {
      message.error('缺少主键，无法修改记录');
      return;
    }
    try {
      const values = await editForm.validateFields();
      setEditSubmitting(true);
      const res = await updateOne({
        id: editingRecord.id,
        ...values,
      });
      unwrapResponse<null>(res, '更新失败');
      message.success(res.message || '更新成功');
      handleCloseEdit();
      actionRef.current?.reloadAndRest?.();
    } catch (error: any) {
      if (error?.errorFields) {
        return;
      }
      message.error(error?.message || '更新失败');
    } finally {
      setEditSubmitting(false);
    }
  };

  const columns: ProColumns<API.PackageMirror>[] = [
    {
      title: '包名',
      dataIndex: 'packageName',
      ellipsis: true,
      width: 180,
      sorter: true,},
    {
      title: '版本',
      dataIndex: 'version',
      width: 180,
    },
    {
      title: '镜像状态',
      dataIndex: 'status',
      valueType: 'select',
      valueEnum: statusValueEnum,
      width: 120,
      sorter: true,
    },
    {
      title: '审核标记',
      dataIndex: 'auditLabel',
      valueType: 'select',
      valueEnum: auditLabelValueEnum,
      width: 140,
      render: (_, record) => {
        const currentLabel = (record.auditLabel ?? -1) as -1 | 0 | 1;

        const config = {
          [-1]: {
            color: 'blue' as const,
            icon: <QuestionCircleOutlined />,
          },
          0: {
            color: 'green' as const,
            icon: <CheckCircleOutlined />,
          },
          1: {
            color: 'orange' as const,
            icon: <ExclamationCircleOutlined />,
          },
        }[currentLabel];

        const text = auditLabelValueEnum[currentLabel]?.text || '未标记';

        return (
          <Tag color={config?.color}>
            <Space size={4}>
              {config?.icon}
              <span>{text}</span>
            </Space>
          </Tag>
        );
      },
      sorter: true,
    },
    {
      title: '审核状态',
      dataIndex: 'manualAudit',
      valueType: 'select',
      valueEnum: manualAuditValueEnum,
      width: 140,
      render: (_, record) => {
        const value = record.manualAudit ?? 0;
        const isAudited = value === 1;
        const color = isAudited ? 'green' : 'blue';
        const text = manualAuditValueEnum[value as 0 | 1]?.text || '待审核';
        const icon = isAudited ? <SafetyCertificateOutlined /> : <ClockCircleOutlined />;

        return (
          <Tag color={color}>
            <Space size={4}>
              {icon}
              <span>{text}</span>
            </Space>
          </Tag>
        );
      },
      sorter: true,
    },
    {
      title: '镜像时间',
      dataIndex: 'mirrorTime',
      valueType: 'dateTime',
      width: 180,
      sorter: true,
      hideInSearch: true,
      render: (_, record) => {
        const raw = record.mirrorTime as any;
        if (!raw) {
          return '-';
        }

        let value: any = raw;
        if (typeof raw === 'string') {
          // 处理带有超过 3 位小数的时间（如 2025-12-03T12:31:40.771349）
          value = raw.replace(/\.\d+$/, (m) => m.slice(0, 4));
        }

        const dt = dayjs(value);
        if (!dt.isValid()) {
          // 如果仍然解析失败，直接回退展示原始字符串，避免 Invalid Date
          return raw;
        }

        return (
          <Space size={4}>
            <CalendarOutlined />
            <span>{dt.format('YYYY-MM-DD HH:mm')}</span>
          </Space>
        );
      },
    },
    {
      title: '发布时间',
      dataIndex: 'updateTime',
      valueType: 'dateTime',
      width: 180,
      sorter: true,
      hideInSearch: true,
      render: (_, record) => {
        const raw = record.updateTime as any;
        if (!raw) {
          return '-';
        }

        let value: any = raw;
        if (typeof raw === 'string') {
          // 处理带有超过 3 位小数的时间字符串，或普通 ISO 字符串
          value = raw.replace(/\.\d+$/, (m) => m.slice(0, 4));
        }

        const dt = dayjs(value);
        if (!dt.isValid()) {
          return raw;
        }

        return (
          <Space size={4}>
            <ClockCircleOutlined />
            <span>{dt.format('YYYY-MM-DD HH:mm')}</span>
          </Space>
        );
      },
    },
    {
      title: '描述',
      dataIndex: 'description',
      width: 300,
      ellipsis: true,
      hideInSearch: true,
      renderText: (text) => (text && text.length > 100 ? `${text.slice(0, 100)}...` : text),
    },
    {
      title: '操作',
      valueType: 'option',
      width: 200,
      fixed: 'right',
      render: (_, record) => [
        <a
          key="edit"
          aria-label="修改该记录"
          onClick={(e) => {
            e.stopPropagation();
            handleOpenEdit(record);
          }}
        >
          修改
        </a>,
        <Popconfirm
          key="delete"
          title="删除后不可恢复，确定删除该记录吗？"
          onConfirm={() => handleDeleteSingle(record.id)}
          okButtonProps={{ loading: deletingId === record.id }}
        >
          <a style={{ color: 'red' }} aria-label="删除该记录" onClick={(e) => e.stopPropagation()}>
            删除
          </a>
        </Popconfirm>,
      ],
    },
  ];

  return (
    <PageContainer>
      <Space direction="vertical" size="large" style={{ width: '100%' }}>

        {/* 列表区域 */}
        <ProTable<API.PackageMirror>
          rowKey="id"
          actionRef={actionRef}
          columns={columns}
          headerTitle="软件包镜像列表"
          search={{ labelWidth: 80 }}
          pagination={{ pageSize: 10 }}
          rowSelection={{
            selectedRowKeys,
            onChange: setSelectedRowKeys,
          }}
          scroll={{ x: 1200 }}
          request={async (params, sorter) => {
            // 从 ProTable 的 sorter 中解析排序字段和顺序
            const sortField = Object.keys(sorter || {}).find((key) => sorter?.[key]);
            // 当为 true 表示正序(ascend)，false 表示倒序(descend)，undefined 表示不排序
            const asc =
              sortField && sorter?.[sortField] === 'ascend'
                ? true
                : sortField && sorter?.[sortField] === 'descend'
                ? false
                : undefined;

            const res = await pagePackages({
              pageNo: params.current,
              pageSize: params.pageSize,
              packageName: params.packageName as string,
              version: params.version as string,
              status: params.status as number,
              auditLabel: params.auditLabel as number,
              manualAudit: params.manualAudit as number,
              sortBy: sortField,
              ase: asc,
            });

            try {
              unwrapResponse<any>(res, '获取列表失败');
            } catch (e: any) {
              message.error(e?.message || '获取列表失败');
              return { data: [], success: false, total: 0 };
            }

            return {
              data: res.data?.records || [],
              success: true,
              total: res.data?.totalRow || 0,
            };
          }}
          toolBarRender={() => [
            <Button key="refresh" icon={<ReloadOutlined />} onClick={() => actionRef.current?.reload()}>
              刷新
            </Button>,
            <Popconfirm
              key="batchDelete"
              title="删除后不可恢复，确认批量删除选中项吗？"
              onConfirm={handleBatchDelete}
              disabled={!selectedRowKeys.length}
            >
              <Button danger disabled={!selectedRowKeys.length} loading={batchLoading}>
                批量删除
              </Button>
            </Popconfirm>,
          ]}
          tableAlertOptionRender={({ onCleanSelected }) => (
            <Space size="small">
              <a
                onClick={() => {
                  onCleanSelected();
                }}
              >
                清空选择
              </a>
              <a onClick={handleBatchDelete}>删除选中</a>
            </Space>
          )}
        />
      </Space>

      <Modal
        open={editModalOpen}
        title="修改记录"
        onOk={handleSubmitEdit}
        onCancel={handleCloseEdit}
        confirmLoading={editSubmitting}
        destroyOnClose
      >
        <Form form={editForm} layout="vertical">
          <Form.Item name="packageName" label="包名" rules={[{ required: true, message: '请输入包名' }]}>
            <Input placeholder="如：requests" />
          </Form.Item>
          <Form.Item name="version" label="版本" rules={[{ required: true, message: '请输入版本' }]}>
            <Input placeholder="如：2.31.0" />
          </Form.Item>
          <Form.Item name="status" label="镜像状态">
            <Select
              allowClear
              options={Object.entries(statusValueEnum).map(([value, item]) => ({
                value: Number(value),
                label: item.text,
              }))}
            />
          </Form.Item>
          <Form.Item name="auditLabel" label="审核标记">
            <Select
              allowClear
              options={Object.entries(auditLabelValueEnum).map(([value, item]) => ({
                value: Number(value),
                label: item.text,
              }))}
            />
          </Form.Item>
          <Form.Item name="manualAudit" label="审核状态">
            <Select
              allowClear
              options={Object.entries(manualAuditValueEnum).map(([value, item]) => ({
                value: Number(value),
                label: item.text,
              }))}
            />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default PyPIMirrorPage;
