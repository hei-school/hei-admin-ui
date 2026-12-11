import {useNotify} from "@/hooks";
import {
  MPBS_RETRY_MAX_COUNT,
  MpbsVerificationRetryItem,
  MpbsVerificationRetryOutcome,
  isRetryLimitReached,
  itemsNeedingAttention,
  retriedCountOf,
  retryMpbsVerifications,
  summarizeRetry,
} from "@/operations/fees/utils/mpbsVerificationRetry";
import {CONFIRM_DIALOG_Z_INDEX} from "@/ui/constants/common_styles";
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
} from "@mui/material";
import {RefreshCw} from "lucide-react";
import {useState} from "react";
import {Confirm, useRefresh} from "react-admin";
import {VERIFY_BUTTON_SX} from "./StyleFeeStat";

const OUTCOME_LABEL: Record<MpbsVerificationRetryOutcome, string> = {
  VERIFIED: "Confirmé",
  STILL_VERIFYING: "Toujours en attente",
  FAILED_IN_PSP: "Refusé par l'opérateur",
  REFERENCE_NOT_FOUND_IN_PSP: "Référence introuvable chez l'opérateur",
  ERROR: "Erreur de vérification",
};

const errorMessageOf = (error: unknown) =>
  (error as {response?: {data?: {message?: string}}})?.response?.data
    ?.message ?? "La vérification des paiements mobiles a échoué.";

const primaryOf = (item: MpbsVerificationRetryItem) =>
  [
    item.student?.ref,
    item.psp_id ?? item.mpbs_id,
    item.outcome && OUTCOME_LABEL[item.outcome],
  ]
    .filter(Boolean)
    .join(" · ");

type RetryReportDialogProps = {
  items: MpbsVerificationRetryItem[];
  summary: string;
  onClose: () => void;
};

const RetryReportDialog = ({
  items,
  summary,
  onClose,
}: Readonly<RetryReportDialogProps>) => (
  <Dialog
    open={items.length > 0}
    onClose={onClose}
    sx={{zIndex: CONFIRM_DIALOG_Z_INDEX}}
    data-testid="retry-mpbs-report"
  >
    <DialogTitle>Paiements mobiles à vérifier</DialogTitle>
    <DialogContent>
      <DialogContentText>{summary}</DialogContentText>
      <List dense>
        {items.map((item) => (
          <ListItem key={item.mpbs_id} disableGutters divider>
            <ListItemText primary={primaryOf(item)} secondary={item.message} />
          </ListItem>
        ))}
      </List>
    </DialogContent>
    <DialogActions>
      <Button onClick={onClose} autoFocus>
        Fermer
      </Button>
    </DialogActions>
  </Dialog>
);

export const RetryMpbsVerificationButton = () => {
  const notify = useNotify();
  const refresh = useRefresh();
  const [isVerifying, setIsVerifying] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [report, setReport] = useState<{
    items: MpbsVerificationRetryItem[];
    summary: string;
  }>({items: [], summary: ""});

  const doRetry = async () => {
    setIsVerifying(true);
    try {
      const result = await retryMpbsVerifications();
      const summary = summarizeRetry(result);
      if (retriedCountOf(result) === 0) {
        notify(summary, {type: "info"});
        return;
      }
      const needingAttention = itemsNeedingAttention(result);
      notify(summary, {
        type:
          needingAttention.length || isRetryLimitReached(result)
            ? "warning"
            : "success",
      });
      setReport({items: needingAttention, summary});
      refresh();
    } catch (error) {
      notify(errorMessageOf(error), {type: "error"});
    } finally {
      setIsConfirmOpen(false);
      setIsVerifying(false);
    }
  };

  return (
    <>
      <Button
        data-testid="retry-mpbs-verification-button"
        onClick={() => setIsConfirmOpen(true)}
        disabled={isVerifying}
        aria-busy={isVerifying}
        variant="outlined"
        size="small"
        startIcon={<RefreshCw size={13} />}
        sx={VERIFY_BUTTON_SX}
      >
        {isVerifying ? "Vérification..." : "Revérifier les paiements"}
      </Button>
      <Confirm
        isOpen={isConfirmOpen}
        loading={isVerifying}
        title="Relancer la vérification des paiements mobiles"
        content={`Les paiements mobiles en attente ou en échec (${MPBS_RETRY_MAX_COUNT} au maximum) vont être revérifiés auprès de l'opérateur. Continuer ?`}
        confirm="Revérifier"
        cancel="Annuler"
        onConfirm={doRetry}
        onClose={() => setIsConfirmOpen(false)}
        sx={{zIndex: CONFIRM_DIALOG_Z_INDEX}}
      />
      <RetryReportDialog
        items={report.items}
        summary={report.summary}
        onClose={() => setReport({items: [], summary: ""})}
      />
    </>
  );
};
