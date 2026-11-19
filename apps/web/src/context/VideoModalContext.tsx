"use client"

import { get } from "http";
import { url } from "inspector/promises";
import { createContext, ReactNode, useContext, useEffect, useState } from "react"

interface VideoModalContextProps {
    openVideo : (url: string, title?: string) => void;
    closeVideo : ()=> void;
}


const VideoModalContext = createContext<VideoModalContextProps | undefined>(undefined);

export function VideoModalProvider({children} : {children : ReactNode}){
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [title, setTitle] = useState<string | null>(null);

    const openVideo = (url:string, videoTitle?: string) => {
        setVideoUrl(url);
        if(videoTitle) setTitle(videoTitle);
    
    }
    const closeVideo = () => setVideoUrl(null);

    useEffect(()=> {
        const handleKeyDown = (e: KeyboardEvent) => {
            if(e.key === "Escape") closeVideo();
        }
        
        if(videoUrl){
            document.body.style.overflow = "hidden";
            window.addEventListener("keydown", handleKeyDown);
        }else{
            document.body.style.overflow = "auto";
        }
        return () => {
            document.body.style.overflow = "auto";
            window.removeEventListener("keydown", handleKeyDown);
        }

    }, [videoUrl]);

    const getEmbedUrl = (input:string) => {
        if(!input) return null;

        const isPlainId = /^[a-zA-Z0-9_-]{10,12}$/.test(input.trim());
        if (isPlainId) {
            return `https://www.youtube.com/embed/${input.trim()}?autoplay=1`;
        }

        if(input.includes("youtube.com/watch?v=")){
            const videoId = input.split("v=")[1]?.split("&")[0];
            return `https://www.youtube.com/embed/${videoId}?autoplay=1`;
        }

        if (input.includes("youtu.be/")) {
            const id = input.split("youtu.be/")[1]?.split("?")[0];
            return `https://www.youtube.com/embed/${id}?autoplay=1`;
        }

        // Fallback for any other URL or embed link already formatted
        return input;
    }

    return(
        <VideoModalContext.Provider value={{openVideo, closeVideo}}>
            {children}
            {videoUrl && (
                <div onClick={closeVideo}
                className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4 backdrop-blur-xs">
                    <div onClick={(e)=> e.stopPropagation()} 
                    className="relative w-full max-w-4xl aspect-video bg-black rounded-lg overflow-hidden shadow-lg">
                        <iframe
                            src={getEmbedUrl(videoUrl) || ""}
                            title={title || ""}
                            className="w-full h-full border-0"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        />
                    </div>
                </div>
            )}
        </VideoModalContext.Provider>
    );
}

export const useVideoModal = () => {
    const context = useContext(VideoModalContext);
    if(!context){
        throw new Error("useVideoModal must be used within a VideoModalProvider");
    }
    return context;
}