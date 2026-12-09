import {useNotify} from "@/hooks";
import {renderMoney} from "@/operations/common/utils/money";
import {MPBS_STATUS_LABEL} from "@/operations/fees/constants";
import {
  MpbsVerificationRetryItem,
  MpbsVerificationRetryOutcome,
  RetryableMpbs,
  getRetryableMpbs,
  itemsNeedingAttention,
  retryMpbsVerifications,
  summarizeRetry,
} from "@/operations/fees/utils/mpbsVerificationRetry";
import {PSP_VALUES} from "@/operations/fees/utils/pspValues";
import {
  COMMON_OUTLINED_BUTTON_PROPS,
  CONFIRM_DIALOG_Z_INDEX,
} from "@/ui/constants/common_styles";
import {PhonelinkRing} from "@mui/icons-material";
import {
  Box,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  List,
  ListItem,
  ListItemText,
  Button as MuiButton,
} from "@mui/material";
import {useState} from "react";
import {Button, Confirm, useRefresh} from "react-admin";

type Props = {
  studentId: string;
};

type Phase = "idle" | "searching" | "verifying";

const BUTTON_LABEL: Record<Phase, string> = {
  idle: "Revérifier paiements",
  searching: "Recherche…",
  verifying: "Vérification…",
};

// Libelle complet, lu par les lecteurs d'ecran et garde sur mobile, ou
// react-admin ne rend plus qu'une icone.
const BUTTON_ARIA_LABEL =
  "Revérifier les paiements mobiles en attente ou en échec";

const OUTCOME_LABEL: Record<MpbsVerificationRetryOutcome, string> = {
  VERIFIED: "Confirmé",
  STILL_VERIFYING: "Toujours en attente",
  FAILED_IN_PSP: "Refusé par l'opérateur",
  REFERENCE_NOT_FOUND_IN_PSP: "Référence introuvable chez l'opérateur",
  ERROR: "Erreur de vérification",
};

const pspLabelOf = (pspType?: RetryableMpbs["psp_type"]) =>
  pspType ? PSP_VALUES[pspType as keyof typeof PSP_VALUES] : undefined;

const errorMessageOf = (error: unknown) =>
  (error as {response?: {data?: {message?: string}}})?.response?.data
    ?.message ?? "La vérification des paiements mobiles a échoué.";

const RetryableMpbsList = ({mpbs}: Readonly<{mpbs: RetryableMpbs[]}>) => (
  <>
    <DialogContentText>
      {`${mpbs.length} paiement(s) mobile(s) en attente ou en échec vont être revérifiés auprès de l'opérateur :`}
    </DialogContentText>
    <List dense data-testid="retry-mpbs-list">
      {mpbs.map((payment) => (
        <ListItem key={payment.id} disableGutters divider>
          <ListItemText
            primary={`${payment.psp_id} · ${renderMoney(payment.amount)}`}
            secondary={[
              pspLabelOf(payment.psp_type),
              MPBS_STATUS_LABEL[payment.status],
              payment.fee_comment,
            ]
              .filter(Boolean)
              .join(" · ")}
          />
        </ListItem>
      ))}
    </List>
    <DialogContentText>Continuer ?</DialogContentText>
  </>
);

type RetryReportDialogProps = {
  items: MpbsVerificationRetryItem[];
  mpbs: RetryableMpbs[];
  summary: string;
  onClose: () => void;
};

const RetryReportDialog = ({
  items,
  mpbs,
  summary,
  onClose,
}: Readonly<RetryReportDialogProps>) => {
  const referenceOf = (item: MpbsVerificationRetryItem) =>
    item.psp_id ??
    mpbs.find((payment) => payment.id === item.mpbs_id)?.psp_id ??
    item.mpbs_id;

  return (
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
              <ListItemText
                primary={`${referenceOf(item)} · ${item.outcome ? OUTCOME_LABEL[item.outcome] : ""}`}
                secondary={item.message}
              />
            </ListItem>
          ))}
        </List>
      </DialogContent>
      <DialogActions>
        <MuiButton onClick={onClose} autoFocus>
          Fermer
        </MuiButton>
      </DialogActions>
    </Dialog>
  );
};

export const RetryMpbsVerificationButton = ({studentId}: Readonly<Props>) => {
  const notify = useNotify();
  const refresh = useRefresh();
  const [phase, setPhase] = useState<Phase>("idle");
  const [mpbs, setMpbs] = useState<RetryableMpbs[]>([]);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [report, setReport] = useState<{
    items: MpbsVerificationRetryItem[];
    summary: string;
  }>({items: [], summary: ""});

  const isBusy = phase !== "idle";

  const prepareRetry = async () => {
    setPhase("searching");
    try {
      const retryable = await getRetryableMpbs(studentId);
      if (retryable.length === 0) {
        notify("Aucun paiement mobile en attente ou en échec à revérifier.", {
          type: "info",
        });
        return;
      }
      setMpbs(retryable);
      setIsConfirmOpen(true);
    } catch (error) {
      notify(errorMessageOf(error), {type: "error"});
    } finally {
      setPhase("idle");
    }
  };

  const doRetry = async () => {
    setPhase("verifying");
    try {
      const result = await retryMpbsVerifications(
        mpbs.map((payment) => payment.id)
      );
      const summary = summarizeRetry(result);
      const needingAttention = itemsNeedingAttention(result);
      notify(summary, {
        type: needingAttention.length ? "warning" : "success",
      });
      setReport({items: needingAttention, summary});
      refresh();
    } catch (error) {
      notify(errorMessageOf(error), {type: "error"});
    } finally {
      setIsConfirmOpen(false);
      setPhase("idle");
    }
  };

  return (
    <Box>
      <Button
        data-testid="retry-mpbs-verification-button"
        label={BUTTON_LABEL[phase]}
        aria-label={BUTTON_ARIA_LABEL}
        aria-busy={isBusy}
        disabled={isBusy}
        onClick={prepareRetry}
        {...COMMON_OUTLINED_BUTTON_PROPS}
      >
        {isBusy ? <CircularProgress size={20} /> : <PhonelinkRing />}
      </Button>
      <Confirm
        isOpen={isConfirmOpen}
        loading={phase === "verifying"}
        title="Relancer la vérification des paiements mobiles"
        content={<RetryableMpbsList mpbs={mpbs} />}
        confirm="Revérifier"
        cancel="Annuler"
        onConfirm={doRetry}
        onClose={() => setIsConfirmOpen(false)}
        sx={{zIndex: CONFIRM_DIALOG_Z_INDEX}}
      />
      <RetryReportDialog
        items={report.items}
        mpbs={mpbs}
        summary={report.summary}
        onClose={() => setReport({items: [], summary: ""})}
      />
    </Box>
  );
};
