import PdfViewer from "@/operations/common/components/PdfViewer";
import {ComplaintAttachment} from "@haapi-3d601c85/typescript-client";
import {Close, Download} from "@mui/icons-material";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Typography,
} from "@mui/material";

export const ComplaintAttachmentPreviewDialog = ({
  attachment,
  onClose,
}: Readonly<{
  attachment: ComplaintAttachment | null;
  onClose: () => void;
}>) => {
  const isImage = attachment?.content_type?.startsWith("image/");
  const isPdf = attachment?.content_type === "application/pdf";

  return (
    <Dialog
      open={!!attachment}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: {height: "80vh", display: "flex", flexDirection: "column"},
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Typography variant="h6">{attachment?.file_name}</Typography>
        <IconButton onClick={onClose} data-testid="close-preview">
          <Close />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{flex: 1, overflow: "auto"}}>
        {isPdf && attachment?.file_url && (
          <PdfViewer
            filename={attachment.file_name ?? "Pièce jointe"}
            url={attachment.file_url}
            sx={{height: "100%"}}
          />
        )}
        {isImage && attachment?.file_url && (
          <img
            src={attachment.file_url}
            alt={attachment.file_name}
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              display: "block",
              margin: "0 auto",
            }}
          />
        )}
        {!isPdf && !isImage && (
          <Typography variant="body2">
            Aperçu non disponible pour ce type de fichier.
          </Typography>
        )}
      </DialogContent>
      {attachment?.file_url && (
        <DialogActions>
          <Button
            component="a"
            href={attachment.file_url}
            target="_blank"
            rel="noopener noreferrer"
            startIcon={<Download />}
          >
            Télécharger
          </Button>
        </DialogActions>
      )}
    </Dialog>
  );
};
