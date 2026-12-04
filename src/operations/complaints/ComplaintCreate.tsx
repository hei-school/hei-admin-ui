import {useNotify} from "@/hooks";
import {Create} from "@/operations/common/components";
import {FILE_FIELD_STYLE} from "@/operations/common/components/FileUploadDialog";
import {Complaint} from "@haapi-3d601c85/typescript-client";
import {useRef} from "react";
import {
  CreateProps,
  FileField,
  FileInput,
  required,
  SelectInput,
  SimpleForm,
  TextInput,
  useCreate,
} from "react-admin";
import {COMPLAINT_TYPE_CHOICES} from "./utils/constants";

interface AttachmentFormValue {
  rawFile?: File;
}

export const ComplaintCreate = ({
  mutationOptions,
  ...props
}: Partial<CreateProps>) => {
  const notify = useNotify();
  const [uploadAttachment] = useCreate();
  const pendingAttachments = useRef<AttachmentFormValue[]>([]);

  return (
    <Create
      title=" "
      {...props}
      transform={(data) => {
        const {attachments, ...complaint} = data;
        pendingAttachments.current = (
          Array.isArray(attachments)
            ? attachments
            : attachments
              ? [attachments]
              : []
        ) as AttachmentFormValue[];
        return complaint;
      }}
      mutationOptions={{
        ...mutationOptions,
        onSuccess: async (data, variables, context) => {
          const complaint = data as Complaint;
          const files = pendingAttachments.current;
          pendingAttachments.current = [];

          await Promise.all(
            files
              .filter((file) => file.rawFile)
              .map((file) =>
                uploadAttachment(
                  "complaint-attachments",
                  {
                    data: {file},
                    meta: {complaintId: complaint.id},
                  },
                  {returnPromise: true}
                ).catch(() => {
                  notify("Un fichier n'a pas pu être envoyé.", {
                    type: "warning",
                  });
                })
              )
          );

          await mutationOptions?.onSuccess?.(data, variables, context);
        },
      }}
    >
      <SimpleForm>
        <SelectInput
          data-testid="complaint-type"
          source="type"
          label="Type"
          choices={COMPLAINT_TYPE_CHOICES}
          validate={required()}
          fullWidth
        />
        <TextInput
          source="title"
          label="Titre"
          validate={required()}
          fullWidth
        />
        <TextInput
          source="description"
          label="Description"
          validate={required()}
          multiline
          rows={4}
          fullWidth
        />
        <FileInput
          source="attachments"
          label="Pièces justificatives (optionnel)"
          multiple
          accept="application/pdf,image/*"
          sx={FILE_FIELD_STYLE}
        >
          <FileField source="src" title="title" />
        </FileInput>
      </SimpleForm>
    </Create>
  );
};
