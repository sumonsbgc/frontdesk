"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import Image from "next/image";
import type { CheckinFlowState } from "../../hooks/useCheckinFlowState";
import { FieldError } from "../common/FieldError";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type SigCanvasInstance = any;

type Props = { flowState: CheckinFlowState };

export const ESignature = ({ flowState }: Props) => {
	const { hasWrittenSignature, setHasWrittenSignature, savedSignature, setSavedSignature, stepErrors, clearFieldError, form } = flowState;

	const canvasRef = useRef<SigCanvasInstance>(null);
	const containerRef = useRef<HTMLDivElement>(null);
	const [isSigning, setIsSigning] = useState(false);
	const [showCanvas, setShowCanvas] = useState(!savedSignature);
	// eslint-disable-next-line @typescript-eslint/no-explicit-any
	const [SigCanvas, setSigCanvas] = useState<ComponentType<any> | null>(null);

	useEffect(() => {
		import("react-signature-canvas").then((m) => setSigCanvas(() => m.default));
	}, []);

	const canvasReady = SigCanvas !== null;

	const resizeCanvas = useCallback(() => {
		if (canvasRef.current && containerRef.current) {
			const canvas = canvasRef.current.getCanvas() as HTMLCanvasElement;
			const { width } = containerRef.current.getBoundingClientRect();
			canvas.width = width;
			canvas.height = 220;
			canvasRef.current.clear();
		}
	}, []);

	useEffect(() => {
		if (!canvasReady || !showCanvas) return;
		let timeout: ReturnType<typeof setTimeout>;
		const handleResize = () => { clearTimeout(timeout); timeout = setTimeout(resizeCanvas, 250); };
		window.addEventListener("resize", handleResize);
		resizeCanvas();
		return () => { window.removeEventListener("resize", handleResize); clearTimeout(timeout); };
	}, [resizeCanvas, canvasReady, showCanvas]);

	const handleBegin = () => { setIsSigning(true); clearFieldError("signature"); };

	const handleEnd = () => {
		if (!canvasRef.current) return;
		const canvas = canvasRef.current.getCanvas() as HTMLCanvasElement;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
		const isEmpty = imageData.data.every((c) => c === 0);
		if (!isEmpty) { setHasWrittenSignature(true); form.setFieldValue("has_written", true); }
	};

	const handleSave = () => {
		if (!canvasRef.current || canvasRef.current.isEmpty()) return;
		const dataUrl = canvasRef.current.toDataURL("image/png") as string;
		setSavedSignature(dataUrl);
		form.setFieldValue("signature", dataUrl);
		form.setFieldValue("has_written", true);
		setHasWrittenSignature(true);
		setShowCanvas(false);
	};

	const handleResign = () => {
		setSavedSignature("");
		form.setFieldValue("signature", "");
		form.setFieldValue("has_written", false);
		setHasWrittenSignature(false);
		setIsSigning(false);
		setShowCanvas(true);
		setTimeout(resizeCanvas, 100);
	};

	return (
		<div className="w-full">
			<p className="text-sm font-semibold text-gray-800 mb-3">
				Your Signature <span className="text-brand">*</span>
			</p>

			{savedSignature && !showCanvas ? (
				<div className="space-y-3">
					<div className="relative w-full h-55 border border-gray-300 rounded-lg overflow-hidden bg-white">
						<Image src={savedSignature} alt="Your signature" fill className="object-contain" unoptimized />
					</div>
					<button type="button" onClick={handleResign} className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium bg-brand text-white hover:bg-brand/90 transition-colors">
						<ReSignIcon />
						Re-sign
					</button>
				</div>
			) : (
				<div className="space-y-3">
					<div ref={containerRef} className="relative w-full border-2 border-dashed border-gray-300 rounded-lg overflow-hidden bg-white" style={{ height: 220 }}>
						{canvasReady && SigCanvas ? (
							<SigCanvas ref={canvasRef} onBegin={handleBegin} onEnd={handleEnd} canvasProps={{ className: "w-full h-full" }} />
						) : (
							<div className="w-full h-full bg-gray-50 animate-pulse" />
						)}
						{!isSigning && !hasWrittenSignature && (
							<div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-gray-400">
								<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} className="w-10 h-10 mb-2">
									<path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
								</svg>
								<p className="text-sm">Draw your signature here</p>
							</div>
						)}
					</div>
					<div className="flex items-center gap-3">
						{hasWrittenSignature && (
							<button type="button" onClick={handleSave} className="px-5 py-2.5 rounded-full text-sm font-medium bg-brand text-white hover:bg-brand/90 transition-colors">
								Save Signature
							</button>
						)}
						{(hasWrittenSignature || isSigning) && (
							<button type="button" onClick={handleResign} className="flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-medium border border-gray-300 text-gray-600 hover:bg-gray-50 transition-colors">
								<ReSignIcon />
								Re-sign
							</button>
						)}
					</div>
				</div>
			)}

			<FieldError messages={stepErrors["signature"]} />
			<input type="hidden" name="signature" value={savedSignature} readOnly />
		</div>
	);
};

const ReSignIcon = () => (
	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="w-4 h-4">
		<path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
	</svg>
);
