import { useRef, useCallback } from 'react';
import { decode, decodeAudioData } from '../utils/audioUtils';

const SAMPLE_RATE = 24000;
const NUM_CHANNELS = 1;

export const useAudioPlayer = () => {
    const audioContextRef = useRef<AudioContext | null>(null);
    const sourceRef = useRef<AudioBufferSourceNode | null>(null);

    const getAudioContext = useCallback(() => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)({
                sampleRate: SAMPLE_RATE,
            });
        }
        return audioContextRef.current;
    }, []);

    const playAudio = useCallback(async (base64Audio: string) => {
        if (!base64Audio) return;
        try {
            const ctx = getAudioContext();
            if (ctx.state === 'suspended') {
                await ctx.resume();
            }
            
            const decodedData = decode(base64Audio);
            const audioBuffer = await decodeAudioData(decodedData, ctx, SAMPLE_RATE, NUM_CHANNELS);

            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.connect(ctx.destination);

            if (sourceRef.current) {
                sourceRef.current.stop();
            }
            sourceRef.current = source;

            source.onended = () => {
                if (sourceRef.current === source) {
                    sourceRef.current = null;
                }
            };
            
            source.start();
        } catch (error) {
            console.error("Failed to play audio:", error);
        }
    }, [getAudioContext]);

    const stopAudio = useCallback(() => {
        if (sourceRef.current) {
            sourceRef.current.stop();
            sourceRef.current = null;
        }
    }, []);

    return { playAudio, stopAudio };
};