export const uploadDocument = async (formData: FormData) => {
    const request_upload = await fetch("http://localhost:5000/api/document/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
    })
    const response_upload = await request_upload.json()
    // if (!response_upload.ok) {
    //     throw new Error(response_upload.error ?? "Upload failed")
    // }
    return response_upload
}

export const fetchMetaData = async () => {
    const request_metadata = await fetch("http://localhost:5000/api/document/get_metadata",
        {
            credentials: "include"
        })
    const response_metadata = await request_metadata.json()
    return response_metadata
}

export const fetchActualData = async (fileId: number) => {
    const request_actualdata = await fetch(`http://localhost:5000/api/document/${fileId}/data`,
        {
            credentials: "include"
        })
    const response_actualData = await request_actualdata.json()
    return response_actualData
}

export const fetchDeleteData = async (fileID: number) => {
    console.log("FIle_Id: ",fileID)
    const request_deleteData = await fetch(`http://localhost:5000/api/document/delete/${fileID}`, {
        method: "DELETE",
        credentials: "include",
    })

    const response = await request_deleteData.json()

    return response
}


export const fetchDocumentsKPIs = async () => {

    const request = await fetch(
        "http://localhost:5000/api/document/documents-kpis",
        {
            credentials: "include"
        }
    );

    const response = await request.json();

    return response;
};