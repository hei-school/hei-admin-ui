import {useToggle} from "@/hooks";
import {Show} from "@/operations/common/components";
import CustomBreadcrumbs from "@/operations/utils/CustomBreadcrumbs";
import {useRole} from "@/security/hooks";
import {EMPTY_TEXT} from "@/ui/constants";
import {Complaint, ComplaintStatus} from "@haapi-3d601c85/typescript-client";
import {
  AddOutlined,
  AttachFile,
  CheckCircle,
  Groups,
  History,
  HourglassTop,
  Notes,
  PlayArrow,
  School,
  Person as StudentIcon,
  Unpublished,
} from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  Chip,
  Divider,
  Stack,
  Tab,
  Tabs,
  Typography,
} from "@mui/material";
import {blue, deepPurple, grey} from "@mui/material/colors";
import {ReactElement, ReactNode, useState} from "react";
import {useRecordContext} from "react-admin";
import {Link as RouterLink, useParams} from "react-router-dom";
import {ComplaintAttachmentList} from "./components/ComplaintAttachmentList";
import {ComplaintStatusActions} from "./components/ComplaintStatusActions";
import {ComplaintStatusHistoryList} from "./components/ComplaintStatusHistoryList";
import {
  COMPLAINT_STATUS_COLORS,
  COMPLAINT_STATUS_LABELS,
  COMPLAINT_TYPE_LABELS,
} from "./utils/constants";

const STATUS_ICONS: Record<ComplaintStatus, ReactElement> = {
  [ComplaintStatus.CREATED]: <HourglassTop fontSize="small" />,
  [ComplaintStatus.ASSIGNED]: <Groups fontSize="small" />,
  [ComplaintStatus.IN_PROGRESS]: <PlayArrow fontSize="small" />,
  [ComplaintStatus.RESOLVED]: <CheckCircle fontSize="small" />,
  [ComplaintStatus.REJECTED]: <Unpublished fontSize="small" />,
};

const IconBadge = ({
  icon,
  bg,
  color,
}: Readonly<{icon: ReactNode; bg: string; color: string}>) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: 40,
      height: 40,
      borderRadius: 1.5,
      bgcolor: bg,
      color,
      flexShrink: 0,
    }}
  >
    {icon}
  </Box>
);

const InfoSegment = ({
  icon,
  bg,
  color,
  label,
  children,
}: Readonly<{
  icon: ReactNode;
  bg: string;
  color: string;
  label: string;
  children: ReactNode;
}>) => (
  <Stack direction="row" spacing={1.25} alignItems="center" sx={{flex: 1}}>
    <IconBadge icon={icon} bg={bg} color={color} />
    <Box>
      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={600}>
        {children}
      </Typography>
    </Box>
  </Stack>
);

const ComplaintActivityPanel = ({
  complaintId,
}: Readonly<{complaintId: string}>) => {
  const [tab, setTab] = useState(0);
  const [isUploadOpen, , toggleUpload] = useToggle();

  return (
    <Box sx={{width: "calc(100% - 20px)", margin: "auto", mt: "50px"}}>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          bgcolor: "background.paper",
          borderRadius: "10px 10px 0 0",
          boxShadow: "2px 2px 15px rgba(0,0,0,.1)",
          pr: 2,
        }}
      >
        <Tabs value={tab} onChange={(_, newTab) => setTab(newTab)} sx={{px: 2}}>
          <Tab
            data-testid="tab-status-history"
            icon={<History fontSize="small" />}
            iconPosition="start"
            label="Historique des statuts"
          />
          <Tab
            data-testid="tab-attachments"
            icon={<AttachFile fontSize="small" />}
            iconPosition="start"
            label="Pièces jointes"
          />
        </Tabs>
        {tab === 1 && (
          <Button
            data-testid="add-attachment"
            variant="outlined"
            startIcon={<AddOutlined />}
            onClick={toggleUpload}
          >
            Ajouter un fichier
          </Button>
        )}
      </Box>
      {tab === 0 ? (
        <ComplaintStatusHistoryList
          complaintId={complaintId}
          title={null}
          icon={null}
          wrapperSx={{
            width: "100%",
            margin: 0,
            mt: 0,
            borderRadius: "0 0 10px 10px",
          }}
        />
      ) : (
        <ComplaintAttachmentList
          complaintId={complaintId}
          title={null}
          icon={null}
          hideAddButton
          isUploadOpen={isUploadOpen}
          onToggleUpload={toggleUpload}
          wrapperSx={{
            width: "100%",
            margin: 0,
            mt: 0,
            borderRadius: "0 0 10px 10px",
          }}
        />
      )}
    </Box>
  );
};

const ComplaintShowContent = () => {
  const complaint = useRecordContext<Complaint>();
  const {isStudent} = useRole();
  if (!complaint) return null;

  const studentName = complaint.student
    ? `${complaint.student.first_name ?? ""} ${complaint.student.last_name ?? ""}`.trim() ||
      EMPTY_TEXT
    : EMPTY_TEXT;

  return (
    <Box sx={{p: 2.5}}>
      <CustomBreadcrumbs
        sx={{mb: 2}}
        items={[
          {
            label: "Réclamations",
            component: RouterLink,
            to: isStudent() ? "/student-complaints" : "/complaints",
          },
          {label: complaint.title ?? EMPTY_TEXT},
        ]}
      />

      <Card
        variant="outlined"
        sx={{
          borderLeft: 4,
          borderLeftColor: "primary.main",
          borderRadius: 2,
        }}
      >
        <Box sx={{p: 2.5}}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="flex-start"
            spacing={2}
          >
            <Stack direction="row" spacing={1.5} alignItems="flex-start">
              <IconBadge
                icon={<Notes fontSize="small" />}
                bg={blue[50]}
                color={blue[700]}
              />
              <Box>
                <Typography variant="h6" fontWeight={600}>
                  {complaint.title}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Description : {complaint.description || EMPTY_TEXT}
                </Typography>
              </Box>
            </Stack>

            {complaint.status && (
              <Chip
                size="small"
                variant="filled"
                color={COMPLAINT_STATUS_COLORS[complaint.status]}
                icon={STATUS_ICONS[complaint.status]}
                label={COMPLAINT_STATUS_LABELS[complaint.status]}
                sx={{fontWeight: 600}}
              />
            )}
          </Stack>

          <Divider sx={{my: 2}} />

          <Stack
            direction="row"
            divider={<Divider orientation="vertical" flexItem />}
            spacing={2}
            flexWrap="wrap"
            useFlexGap
          >
            <InfoSegment
              icon={<School fontSize="small" />}
              bg={blue[50]}
              color={blue[700]}
              label="Type"
            >
              {complaint.type
                ? COMPLAINT_TYPE_LABELS[complaint.type]
                : EMPTY_TEXT}
            </InfoSegment>

            <InfoSegment
              icon={<StudentIcon fontSize="small" />}
              bg={deepPurple[50]}
              color={deepPurple[400]}
              label="Étudiant"
            >
              {studentName}
            </InfoSegment>

            {complaint.assignees && complaint.assignees.length > 0 && (
              <Stack
                direction="row"
                spacing={1.25}
                alignItems="center"
                sx={{flex: 1}}
              >
                <IconBadge
                  icon={<Groups fontSize="small" />}
                  bg={grey[200]}
                  color={grey[700]}
                />
                <Box>
                  <Typography variant="caption" color="text.secondary">
                    Assigné à
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    {complaint.assignees.map((assignee) => (
                      <Chip
                        key={assignee.id}
                        size="small"
                        icon={<StudentIcon />}
                        label={`${assignee.first_name ?? ""} ${assignee.last_name ?? ""}`.trim()}
                      />
                    ))}
                  </Stack>
                </Box>
              </Stack>
            )}
          </Stack>
        </Box>
      </Card>

      <Box sx={{mt: 2}}>
        <ComplaintStatusActions />
      </Box>
    </Box>
  );
};

export const ComplaintShow = () => {
  const {id} = useParams();

  return (
    <Box>
      <Show id={id} resource="complaints" title="Détails de la réclamation">
        <ComplaintShowContent />
      </Show>
      {id && <ComplaintActivityPanel complaintId={id} />}
    </Box>
  );
};
