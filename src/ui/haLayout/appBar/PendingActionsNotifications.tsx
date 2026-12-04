import {NotificationsNoneOutlined} from "@mui/icons-material";
import {
  alpha,
  Badge,
  Box,
  Divider,
  IconButton,
  Popover,
  Stack,
  Typography,
} from "@mui/material";
import {
  AlertCircle,
  Archive,
  Flag,
  Mail,
  MoveRight,
  Wallet,
} from "lucide-react";
import {useState} from "react";
import {Link, useGetList, useGetOne} from "react-admin";
import {useNavigate} from "react-router-dom";

import {PALETTE_COLORS} from "@/haTheme";
import {useFeesToArchive} from "@/operations/fees/hooks/useFeesToArchive";
import authProvider from "@/providers/authProvider";
import {useRole} from "@/security/hooks";
import {
  ComplaintStatus,
  PaymentStatus,
  RetakeExamStatus,
} from "@haapi-3d601c85/typescript-client";

const CREDIT_COLOR = "#10B981";
const ARCHIVE_COLOR = "#3B82F6";
const CANCELLATION_COLOR = "#F59E0B";
const COMPLAINT_COLOR = "#EF4444";
const ASSIGNED_COMPLAINT_COLOR = "#8B5CF6";
const STUDENT_COMPLAINT_COLOR = "#EC4899";
const LETTER_COLOR = "#0EA5E9";

const NotificationBlock = ({
  icon,
  label,
  countLabel,
  color,
  to,
  onNavigate,
}: {
  icon: React.ReactNode;
  label: string;
  countLabel: string;
  color: string;
  to: string;
  onNavigate: () => void;
}) => {
  const navigate = useNavigate();

  return (
    <Box
      onClick={() => {
        onNavigate();
        navigate(to);
      }}
      sx={{
        "border": "1px solid",
        "borderColor": alpha(color, 0.2),
        "borderRadius": "8px",
        "bgcolor": alpha(color, 0.05),
        "p": 1.5,
        "cursor": "pointer",
        "&:hover": {bgcolor: alpha(color, 0.1)},
      }}
    >
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Box sx={{display: "flex", alignItems: "center", gap: 1}}>
          {icon}
          <Typography variant="body2" fontWeight="bold">
            {label}
          </Typography>
        </Box>
        <Box
          component="span"
          sx={{
            fontSize: "0.75rem",
            fontWeight: "bold",
            color,
            bgcolor: alpha(color, 0.12),
            border: "1px solid",
            borderColor: alpha(color, 0.25),
            borderRadius: "12px",
            px: 1,
            py: 0.25,
            whiteSpace: "nowrap",
          }}
        >
          {countLabel}
        </Box>
      </Box>
      <Box sx={{display: "flex", justifyContent: "center", mt: 1}}>
        <Link
          to={to}
          onClick={(event) => {
            event.stopPropagation();
            onNavigate();
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            fontSize: 13,
            fontWeight: 600,
            color,
            textDecoration: "none",
          }}
        >
          Voir
          <MoveRight size={14} />
        </Link>
      </Box>
    </Box>
  );
};

export const PendingActionsNotifications = () => {
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const {isAdmin, isManager, isTeacher, isStudent} = useRole();
  const isStaffLevel = isAdmin() || isManager();
  const currentUserId = authProvider.getCachedWhoami().id;

  const {toArchiveFees} = useFeesToArchive();
  const {data: pendingCreditPayments} = useGetList(
    "credit-payments",
    {
      filter: {status: PaymentStatus.CREATED},
      pagination: {page: 1, perPage: 500},
    },
    {enabled: isStaffLevel}
  );
  const {data: pendingCancellations} = useGetList(
    "retakeExams",
    {
      filter: {status: RetakeExamStatus.TO_CANCEL},
      pagination: {page: 1, perPage: 500},
    },
    {enabled: isStaffLevel}
  );
  const {data: pendingComplaints} = useGetList(
    "complaints",
    {
      filter: {complaintStatus: ComplaintStatus.CREATED},
      pagination: {page: 1, perPage: 500},
    },
    {enabled: isStaffLevel}
  );
  const {data: assignedComplaints} = useGetList(
    "complaints",
    {
      filter: {assigneeId: currentUserId},
      pagination: {page: 1, perPage: 500},
    },
    {enabled: isTeacher()}
  );
  const {data: myComplaints} = useGetList(
    "student-complaints",
    {pagination: {page: 1, perPage: 500}},
    {enabled: isStudent()}
  );
  const {data: letterStats} = useGetOne(
    "letters-stats",
    {id: undefined},
    {enabled: isStaffLevel}
  );

  const toArchiveCount = toArchiveFees.length;
  const pendingCreditCount = pendingCreditPayments?.length ?? 0;
  const pendingCancellationCount = pendingCancellations?.length ?? 0;
  const pendingComplaintCount = pendingComplaints?.length ?? 0;
  const pendingAssignedComplaintCount =
    assignedComplaints?.filter(
      (complaint) =>
        complaint.status !== ComplaintStatus.RESOLVED &&
        complaint.status !== ComplaintStatus.REJECTED
    ).length ?? 0;
  const pendingMyComplaintCount =
    myComplaints?.filter(
      (complaint) =>
        complaint.status === ComplaintStatus.ASSIGNED ||
        complaint.status === ComplaintStatus.IN_PROGRESS
    ).length ?? 0;
  const pendingLetterCount = letterStats?.pending ?? 0;
  const totalNotificationCount =
    toArchiveCount +
    pendingCreditCount +
    pendingCancellationCount +
    pendingComplaintCount +
    pendingAssignedComplaintCount +
    pendingMyComplaintCount +
    pendingLetterCount;
  const hasNotifications = totalNotificationCount > 0;

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) =>
    setAnchorEl(event.currentTarget);
  const handleClose = () => setAnchorEl(null);
  const open = Boolean(anchorEl);
  const id = open ? "admin-notifications-popover" : undefined;

  return (
    <div>
      <IconButton
        aria-describedby={id}
        onClick={handleClick}
        data-testid="appbar-admin-notifications"
      >
        <Badge
          color="error"
          badgeContent={totalNotificationCount}
          max={99}
          invisible={!hasNotifications}
        >
          <NotificationsNoneOutlined
            sx={{color: PALETTE_COLORS.primary, fontSize: "35px", mt: 0.5}}
          />
        </Badge>
      </IconButton>
      <Popover
        id={id}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "left",
        }}
      >
        <Box sx={{padding: 2, minWidth: 300}}>
          <Typography fontWeight="bold" sx={{color: PALETTE_COLORS.yellow}}>
            Notifications
          </Typography>
          <Divider sx={{my: 1, bgcolor: PALETTE_COLORS.yellow}} />
          {!hasNotifications && (
            <Typography variant="body2" color="text.secondary">
              Aucune notification pour le moment.
            </Typography>
          )}
          <Stack spacing={1.5}>
            {pendingCreditCount > 0 && (
              <NotificationBlock
                icon={<Wallet size={18} color={CREDIT_COLOR} />}
                label="Paiements par crédit à valider"
                countLabel={`${pendingCreditCount} en attente`}
                color={CREDIT_COLOR}
                to="/credit-payments"
                onNavigate={handleClose}
              />
            )}
            {toArchiveCount > 0 && (
              <NotificationBlock
                icon={<Archive size={18} color={ARCHIVE_COLOR} />}
                label="Frais à archiver"
                countLabel={`${toArchiveCount} à archiver`}
                color={ARCHIVE_COLOR}
                to="/fees-to-archive"
                onNavigate={handleClose}
              />
            )}
            {pendingCancellationCount > 0 && (
              <NotificationBlock
                icon={<AlertCircle size={18} color={CANCELLATION_COLOR} />}
                label="Demandes d'annulation de rattrapage"
                countLabel={`${pendingCancellationCount} en attente`}
                color={CANCELLATION_COLOR}
                to="/retake-exams/cancellation"
                onNavigate={handleClose}
              />
            )}
            {pendingComplaintCount > 0 && (
              <NotificationBlock
                icon={<Flag size={18} color={COMPLAINT_COLOR} />}
                label="Réclamations créées"
                countLabel={`${pendingComplaintCount} en attente`}
                color={COMPLAINT_COLOR}
                to="/complaints"
                onNavigate={handleClose}
              />
            )}
            {pendingAssignedComplaintCount > 0 && (
              <NotificationBlock
                icon={<Flag size={18} color={ASSIGNED_COMPLAINT_COLOR} />}
                label="Réclamations qui vous sont assignées"
                countLabel={`${pendingAssignedComplaintCount} en attente`}
                color={ASSIGNED_COMPLAINT_COLOR}
                to="/complaints"
                onNavigate={handleClose}
              />
            )}
            {pendingMyComplaintCount > 0 && (
              <NotificationBlock
                icon={<Flag size={18} color={STUDENT_COMPLAINT_COLOR} />}
                label="Vos réclamations en cours de traitement"
                countLabel={`${pendingMyComplaintCount} en cours`}
                color={STUDENT_COMPLAINT_COLOR}
                to="/student-complaints"
                onNavigate={handleClose}
              />
            )}
            {pendingLetterCount > 0 && (
              <NotificationBlock
                icon={<Mail size={18} color={LETTER_COLOR} />}
                label="Lettres en attente"
                countLabel={`${pendingLetterCount} en attente`}
                color={LETTER_COLOR}
                to="/profile?tab=letters"
                onNavigate={handleClose}
              />
            )}
          </Stack>
        </Box>
      </Popover>
    </div>
  );
};
