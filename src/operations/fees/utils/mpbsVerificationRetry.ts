import {getAxiosInstance} from "@/config/axios";
import authProvider from "@/providers/authProvider";
import {FeeStatusEnum, MpbsStatus} from "@haapi-3d601c85/typescript-client";

// POST /mpbs/verifications/retry n'est pas encore dans le client genere
// (@haapi-3d601c85/typescript-client 1.187.1) : appel direct en attendant.
// TODO: remplacer par payingApi().retryMpbsVerifications une fois le client mis a jour.

export type MpbsVerificationRetryOutcome =
  | "VERIFIED"
  | "STILL_VERIFYING"
  | "FAILED_IN_PSP"
  | "REFERENCE_NOT_FOUND_IN_PSP"
  | "ERROR";

export type MpbsVerificationRetryItem = {
  mpbs_id?: string;
  psp_id?: string;
  fee_id?: string;
  student?: {ref?: string; first_name?: string; last_name?: string};
  previous_status?: MpbsStatus;
  new_status?: MpbsStatus;
  fee_status?: FeeStatusEnum;
  outcome?: MpbsVerificationRetryOutcome;
  message?: string;
};

export type MpbsVerificationRetryResult = {
  retried?: number;
  verified?: number;
  still_verifying?: number;
  failed_in_psp?: number;
  reference_not_found_in_psp?: number;
  errored?: number;
  items?: MpbsVerificationRetryItem[];
};

const API_URL = process.env.REACT_APP_API_URL;

const authHeaders = () => {
  const {bearer} = authProvider.getCachedWhoami();
  return bearer ? {Authorization: `Bearer ${bearer}`} : {};
};

// Sans mpbs_ids, le back revérifie lui-meme les paiements PENDING/FAILED qui
// ont une reference de transaction, au plus MPBS_RETRY_MAX_COUNT par appel.
export const MPBS_RETRY_MAX_COUNT = 50;

export const retryMpbsVerifications = () =>
  getAxiosInstance()
    .post<MpbsVerificationRetryResult>(
      `${API_URL}mpbs/verifications/retry`,
      {max_count: MPBS_RETRY_MAX_COUNT},
      {headers: authHeaders()}
    )
    .then(({data}) => data);

const OUTCOMES_NEEDING_ATTENTION: MpbsVerificationRetryOutcome[] = [
  "FAILED_IN_PSP",
  "REFERENCE_NOT_FOUND_IN_PSP",
  "ERROR",
];

// Les paiements que le manager doit regarder de plus pres : l'operateur les a
// refuses, ne les connait pas, ou la verification a plante.
export const itemsNeedingAttention = (result: MpbsVerificationRetryResult) =>
  (result.items ?? []).filter(
    (item) => item.outcome && OUTCOMES_NEEDING_ATTENTION.includes(item.outcome)
  );

export const retriedCountOf = (result: MpbsVerificationRetryResult) =>
  result.retried ?? result.items?.length ?? 0;

// Le back s'arrete a max_count : s'il l'a atteint, d'autres paiements peuvent
// encore attendre une revérification.
export const isRetryLimitReached = (result: MpbsVerificationRetryResult) =>
  retriedCountOf(result) >= MPBS_RETRY_MAX_COUNT;

export const NOTHING_TO_RETRY_MESSAGE =
  "Aucun paiement en attente à revérifier.";

export const summarizeRetry = (result: MpbsVerificationRetryResult) => {
  const retried = retriedCountOf(result);
  if (retried === 0) {
    return NOTHING_TO_RETRY_MESSAGE;
  }
  const parts = [
    [result.verified, "confirmé(s)"],
    [result.still_verifying, "toujours en attente"],
    [result.failed_in_psp, "refusé(s) par l'opérateur"],
    [result.reference_not_found_in_psp, "référence(s) introuvable(s)"],
    [result.errored, "en erreur"],
  ]
    .filter(([count]) => Number(count) > 0)
    .map(([count, label]) => `${count} ${label}`);
  const summary = `${retried} paiement(s) revérifié(s)${parts.length ? ` : ${parts.join(", ")}` : ""}.`;
  return isRetryLimitReached(result)
    ? `${summary} D'autres paiements peuvent rester à revérifier : relancez la vérification.`
    : summary;
};
