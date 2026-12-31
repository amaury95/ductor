import type { Audio } from "@amauryuh/data";
import type { ExerciseProps } from "@/content/types";
import type { Audio as AudioContent } from "@/gen/exercises/study/v1/audio_pb";

import { useState } from "react";
import { Headphones } from "@gravity-ui/icons";
import { useDownload } from "@amauryuh/data";
import { Layout } from "@amauryuh/ui";
import { useParams } from "react-router-dom";

import LoadingBody from "@/components/LoadingBody";
import AudioPlayer from "@/components/media/AudioPlayer";
import DownloadCard from "@/components/media/DownloadCard";
import { useProgress } from "@/hooks/useProgress";
import { findExercise } from "@/utils/course";
import { latest } from "@/utils/progress";
import { mediaUrl } from "@/utils/urls";

/** Download a recording, then listen with the app's own controls, as often as needed. */
export default function AudioExercise({
  content,
}: ExerciseProps<AudioContent>) {
  const { audio, intro } = content;
  const { logs, add, finish } = useProgress();
  const place = latest(logs, "audioPlace");
  const file = useDownload<Audio>(mediaUrl(audio));
  const title = findExercise(useParams()["*"] ?? "")?.exercise.title;
  // The store keeps a removed file in memory, so its data doesn't go away by itself
  const [removed, setRemoved] = useState(false);
  const media = removed ? undefined : file.data;

  if (!file.checked) return <LoadingBody />;

  return (
    <Layout.Body className="flex-col">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pt-2 pb-10 sm:px-8 md:pt-6">
        {intro && <p className="px-1 text-sm text-muted">{intro}</p>}

        {media ? (
          <AudioPlayer
            media={media}
            savedPosition={place?.position}
            title={title ?? "Recording"}
            wasPlaying={place?.playing}
            onFinish={finish}
            onPosition={(position, playing) =>
              add({
                data: { case: "audioPlace", value: { position, playing } },
              })
            }
            onRemove={() => {
              setRemoved(true);
              file.remove();
            }}
          />
        ) : (
          <DownloadCard
            action="listen"
            file={file}
            icon={Headphones}
            name="recording"
            onDownload={() => {
              setRemoved(false);
              file.download();
            }}
          />
        )}
      </div>
    </Layout.Body>
  );
}
