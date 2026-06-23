import { useMutation } from "@tanstack/react-query";
import { uploadCover } from "../../api/uploads";

export function useUploadCoverMutation() {
  return useMutation({
    mutationFn: (file: File) => uploadCover(file),
  });
}
