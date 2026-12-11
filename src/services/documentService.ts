import { apiFetch } from "./apiFetch";
export const uploadDocument = async (formData: FormData) => {
    const request_upload = await apiFetch(
        "/api/document/upload",
        {
            method: "POST",
            body: formData,
        }
    );
    const response_upload = await request_upload.json()
    // if (!response_upload.ok) {
    //     throw new Error(response_upload.error ?? "Upload failed")
    // }
    return response_upload
}

export const fetchMetaData = async () => {
    const request_metadata = await apiFetch(
        "/api/document/get_metadata"
    );
    const response_metadata = await request_metadata.json()
    return response_metadata
}

export const fetchActualData = async (fileId: number) => {
    const request_actualdata = await apiFetch(
        `/api/document/${fileId}/data`
    );
    const response_actualData = await request_actualdata.json()
    return response_actualData
}

export const fetchDeleteData = async (fileID: number) => {
    const request_deleteData = await apiFetch(
        `/api/document/delete/${fileID}`,
        {
            method: "DELETE",
        }
    );
    const response = await request_deleteData.json()

    return response
}


export const fetchDocumentsKPIs = async () => {

    const request = await apiFetch(
        "/api/document/documents-kpis"
    );

    const response = await request.json();

    return response;
};

export const retryDocument = async (fileID: number) => {
    const response = await apiFetch(`/api/document/${fileID}/retry`, {
        method: "POST",
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.message || "Document reprocessing failed");
    }
    return data;
};
