import {useToggle} from "@/hooks";
import {DateField} from "@/operations/common/components/fields";
import {FileUploadDialog} from "@/operations/common/components/FileUploadDialog";
import {HaList} from "@/ui/haList";
import {ComplaintAttachment} from "@haapi-3d601c85/typescript-client";
import {AddOutlined, AttachFile, Visibility} from "@mui/icons-material";
import {Button, IconButton, SxProps, Theme} from "@mui/material";
import {ReactNode, useState} from "react";
import {FunctionField, TextField} from "react-admin";
import {ComplaintAttachmentPreviewDialog} from "./ComplaintAttachmentPreviewDialog";

export const ComplaintAttachmentList = ({
  complaintId,
  wrapperSx,
  title = "Pièces jointes",
  icon = <AttachFile />,
  hideAddButton = false,
  isUploadOpen,
  onToggleUpload,
}: Readonly<{
  complaintId: string;
  wrapperSx?: SxProps<Theme>;
  title?: ReactNode;
  icon?: ReactNode;
  hideAddButton?: boolean;
  isUploadOpen?: boolean;
  onToggleUpload?: () => void;
}>) => {
  const [internalOpen, , internalToggle] = useToggle();
  const isOpen = isUploadOpen ?? internalOpen;
  const toggle = onToggleUpload ?? internalToggle;
  const [previewedAttachment, setPreviewedAttachment] =
    useState<ComplaintAttachment | null>(null);

  return (
    <>
      <HaList
        title={title}
        resource="complaint-attachments"
        icon={icon}
        emptyListMessage="Aucun fichier joint à cette réclamation"
        datagridProps={{rowClick: false}}
        listProps={{filter: {complaintId}, title: " "}}
        wrapperSx={wrapperSx}
        directActions={
          !hideAddButton && (
            <Button
              data-testid="add-attachment"
              variant="outlined"
              startIcon={<AddOutlined />}
              onClick={toggle}
            >
              Ajouter un fichier
            </Button>
          )
        }
      >
        <TextField source="file_name" label="Nom du fichier" />
        <TextField source="uploaded_by.first_name" label="Prénom" />
        <TextField source="uploaded_by.last_name" label="Nom" />
        <DateField source="created_at" label="Ajouté le" showTime />
        <FunctionField<ComplaintAttachment>
          label=""
          render={(attachment) =>
            attachment?.file_url ? (
              <IconButton
                data-testid="preview-attachment"
                onClick={(event) => {
                  event.stopPropagation();
                  setPreviewedAttachment(attachment);
                }}
              >
                <Visibility fontSize="small" />
              </IconButton>
            ) : null
          }
        />
      </HaList>

      <FileUploadDialog
        isOpen={isOpen}
        onClose={toggle}
        title="Ajouter une pièce jointe"
        resource="complaint-attachments"
        accept="application/pdf,image/*"
        meta={{complaintId}}
        confirmContent="Voulez-vous ajouter ce fichier comme pièce justificative ?"
      />

      <ComplaintAttachmentPreviewDialog
        attachment={previewedAttachment}
        onClose={() => setPreviewedAttachment(null)}
      />
    </>
  );
};
