import { Spinner } from "@/modules/shared/components";

export const Submit = ({ value, isLoading }: { value: string; isLoading: boolean }) => {
  return (
    <button className="btn-brand block w-full cursor-pointer" type="submit" disabled={isLoading}>
      {isLoading ? <Spinner color="white" /> : value}
    </button>
  )
}
