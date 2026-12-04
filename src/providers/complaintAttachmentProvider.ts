import {complaintApi} from "@/providers/api";
import {MULTIPART_HEADERS} from "@/providers/constants";
import {
  HaDataProviderType,
  HaFilter,
  notImplemented,
} from "@/providers/HaDataProviderType";
import {ComplaintAttachment} from "@haapi-3d601c85/typescript-client";

interface ComplaintAttachmentFilter extends HaFilter {
  complaintId?: string;
}

interface ComplaintAttachmentMeta {
  complaintId?: string;
}

interface ComplaintAttachmentPayload {
  file?: {rawFile?: File};
}

// the backend rejects a filename containing an extension (it detects the
// content type from the file's bytes instead)
const stripExtension = (filename: string) => filename.replace(/\.[^./]+$/, "");

const complaintAttachmentProvider: HaDataProviderType<
  ComplaintAttachment,
  ComplaintAttachmentFilter,
  ComplaintAttachmentMeta,
  ComplaintAttachmentPayload[]
> = {
  getList: async (_page, _perPage, filter) => {
    const complaintId = filter?.complaintId;
    if (!complaintId) return {data: []};
    return complaintApi()
      .getComplaintAttachments(complaintId)
      .then((response) => ({data: response.data}));
  },
  getOne: notImplemented,
  saveOrUpdate: async ([payload], params) => {
    const complaintId = params?.meta?.complaintId;
    const file = payload?.file?.rawFile;
    if (!complaintId || !file) return [];
    return complaintApi()
      .uploadComplaintAttachment(complaintId, stripExtension(file.name), file, {
        headers: MULTIPART_HEADERS,
      })
      .then((response) => [response.data]);
  },
  delete: notImplemented,
};

export default complaintAttachmentProvider;
