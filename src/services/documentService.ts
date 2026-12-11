import { apiFetch } from "./apiFetch";

const readResponse = async (response: Response, fallbackMessage: string) => {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            typeof data.message === "string" && data.message
                ? data.message
                : fallbackMessage
        );
    }

    return data;
};

export const uploadDocument = async (formData: FormData) => {
    const response = await apiFetch("/api/document/upload", {
        method: "POST",
        body: formData,
    });

    return readResponse(response, "File upload failed");
};

export const fetchMetaData = async () => {
    const response = await apiFetch("/api/document/get_metadata");
    return readResponse(response, "Could not load documents");
};

export const fetchActualData = async (fileId: number) => {
    const response = await apiFetch(`/api/document/${fileId}/data`);
    return readResponse(response, "Could not load document data");
};

export const fetchDeleteData = async (fileID: number) => {
    const response = await apiFetch(`/api/document/delete/${fileID}`, {
        method: "DELETE",
    });

    return readResponse(response, "Document deletion failed");
};

export const fetchDocumentsKPIs = async () => {
    const response = await apiFetch("/api/document/documents-kpis");
    return readResponse(response, "Could not load document statistics");
};

export const retryDocument = async (fileID: number) => {
    const response = await apiFetch(`/api/document/${fileID}/retry`, {
        method: "POST",
    });

    return readResponse(response, "Document reprocessing failed");
};
