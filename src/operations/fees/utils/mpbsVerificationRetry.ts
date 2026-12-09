import {getAxiosInstance} from "@/config/axios";
import {payingApi} from "@/providers/api";
import authProvider from "@/providers/authProvider";
import {
  Fee,
  FeeStatusEnum,
  Mpbs,
  MpbsStatus,
} from "@haapi-3d601c85/typescript-client";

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

// Avec mpbs_ids, le back ne revérifie que ces paiements (max_count est ignore).
// Il refuse toute la requete (400) si l'un d'eux n'est pas PENDING/FAILED ou
// n'a pas de psp_id : d'ou le filtrage en amont dans getRetryableMpbs.
export const retryMpbsVerifications = (mpbsIds: string[]) =>
  getAxiosInstance()
    .post<MpbsVerificationRetryResult>(
      `${API_URL}mpbs/verifications/retry`,
      {mpbs_ids: mpbsIds},
      {headers: authHeaders()}
    )
    .then(({data}) => data);

const FEES_PAGE_SIZE = 100;
const MAX_FEES_PAGES = 20;

const RETRYABLE_STATUSES: MpbsStatus[] = [
  MpbsStatus.PENDING,
  MpbsStatus.FAILED,
];

const getAllStudentFees = async (studentId: string) => {
  const fees: Fee[] = [];
  for (let page = 1; page <= MAX_FEES_PAGES; page++) {
    const {data} = await payingApi().getFeesByStudentId(
      studentId,
      page,
      FEES_PAGE_SIZE
    );
    fees.push(...data);
    if (data.length < FEES_PAGE_SIZE) break;
  }
  return fees;
};

export type RetryableMpbs = {
  id: string;
  psp_id: string;
  psp_type?: Mpbs["psp_type"];
  status: MpbsStatus;
  amount?: number;
  fee_comment?: string;
};

// Memes regles que MpbsVerificationRetryService.getRetryableById (mode
// mpbs_ids) : statut PENDING ou FAILED, et une reference de transaction
// (psp_id) a redemander au PSP.
export const getRetryableMpbs = async (
  studentId: string
): Promise<RetryableMpbs[]> => {
  const fees = await getAllStudentFees(studentId);
  const byId = new Map<string, RetryableMpbs>();
  fees.forEach((fee) =>
    (fee.mpbs ?? []).forEach((mpbs) => {
      const pspId = mpbs.psp_id?.trim();
      if (
        !mpbs.id ||
        !pspId ||
        !RETRYABLE_STATUSES.includes(mpbs.status!) ||
        byId.has(mpbs.id)
      ) {
        return;
      }
      byId.set(mpbs.id, {
        id: mpbs.id,
        psp_id: pspId,
        psp_type: mpbs.psp_type,
        status: mpbs.status!,
        amount: mpbs.amount,
        fee_comment: fee.comment,
      });
    })
  );
  return [...byId.values()];
};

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

export const summarizeRetry = (result: MpbsVerificationRetryResult) => {
  const parts = [
    [result.verified, "confirmé(s)"],
    [result.still_verifying, "toujours en attente"],
    [result.failed_in_psp, "refusé(s) par l'opérateur"],
    [result.reference_not_found_in_psp, "référence(s) introuvable(s)"],
    [result.errored, "en erreur"],
  ]
    .filter(([count]) => Number(count) > 0)
    .map(([count, label]) => `${count} ${label}`);
  const retried = result.retried ?? result.items?.length ?? 0;
  return `${retried} paiement(s) revérifié(s)${parts.length ? ` : ${parts.join(", ")}` : ""}.`;
};
