import { TrashBin } from "@gravity-ui/icons";
import { AlertDialog, Button } from "@heroui/react";

/** Removes the file of an exercise from the device, after asking. */
export default function DeleteButton({
  name,
  action,
  onDelete,
}: {
  /** What the file is, such as "book". */
  name: string;
  /** What it's for, such as "read". */
  action: string;
  onDelete: () => void;
}) {
  return (
    <AlertDialog>
      <Button
        isIconOnly
        aria-label={`Delete ${name} from this device`}
        className="shrink-0 text-muted"
        size="sm"
        variant="ghost"
      >
        <TrashBin />
      </Button>
      <AlertDialog.Backdrop>
        <AlertDialog.Container>
          <AlertDialog.Dialog className="sm:max-w-100">
            <AlertDialog.Header>
              <AlertDialog.Heading>Delete this {name}?</AlertDialog.Heading>
            </AlertDialog.Header>
            <AlertDialog.Body>
              <p>
                It will be removed from this device, and you’ll need to download
                it again to {action}. Your place is kept.
              </p>
            </AlertDialog.Body>
            <AlertDialog.Footer>
              <Button slot="close" variant="tertiary">
                Cancel
              </Button>
              <Button slot="close" variant="danger" onPress={onDelete}>
                Delete
              </Button>
            </AlertDialog.Footer>
          </AlertDialog.Dialog>
        </AlertDialog.Container>
      </AlertDialog.Backdrop>
    </AlertDialog>
  );
}
