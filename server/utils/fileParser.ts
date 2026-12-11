import fs from "fs";
import path from "path";
import { parse } from "csv-parse/sync";
import ExcelJS from "exceljs";

const MAX_ROWS = 50000;

function normalizeCell(value: any): unknown {
    if (value === null || value === undefined) return null;
    if (value instanceof Date) return value.toISOString();
    if (typeof value === "object") {
        if ("result" in value) return normalizeCell(value.result);
        if ("richText" in value) return value.richText.map((t: any) => t.text).join("");
        if ("text" in value) return value.text;
        return null;
    }
    return value;
}

const aliases: Record<string, string[]> = {
    order_id: ["orderid", "order", "orderno", "ordernumber", "invoiceid", "invoiceno", "transactionid"],
    customer_name: ["customer", "customername", "client", "clientname", "buyer", "buyername", "customerfullname"],
    order_date: ["date", "orderdate", "purchasedate", "transactiondate", "invoicedate", "createdat"],
    product_name: ["product", "productname", "item", "itemname", "producttitle"],
    category: ["category", "productcategory", "itemcategory", "producttype", "type"],
    unit_price: ["price", "unitprice", "unitpricepkr", "sellingprice", "saleprice", "productprice", "rate"],
    quantity: ["qty", "quantity", "units", "unitssold", "itemquantity"],
    total_amount: ["amount", "total", "totalamount", "totalamountpkr", "revenue", "sales", "netsales", "ordertotal", "grandtotal"],
    city: ["city", "town", "market", "location", "shippingcity"],
    order_status: ["status", "orderstatus", "paymentstatus"],
};

const aliasLookup = new Map<string, string>();
for (const [canonical, names] of Object.entries(aliases)) {
    aliasLookup.set(canonical.replace(/[^a-z0-9]/g, ""), canonical);
    for (const name of names) aliasLookup.set(name.replace(/[^a-z0-9]/g, ""), canonical);
}

function normalizeHeader(header: string): string {
    const compact = header.trim().toLowerCase().replace(/[^a-z0-9]/g, "");
    return aliasLookup.get(compact) ?? header.trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");
}

function normalizeRecord(record: Record<string, unknown>): Record<string, unknown> {
    const normalized: Record<string, unknown> = {};
    for (const [header, value] of Object.entries(record)) {
        const key = normalizeHeader(header);
        if (!key) continue;
        if (Object.prototype.hasOwnProperty.call(normalized, key) &&
            normalized[key] !== null && value !== null &&
            String(normalized[key]) !== String(value)) {
            throw new Error(`Multiple columns map to "${key}". Keep only one of those columns in your file.`);
        }
        if (normalized[key] === undefined || normalized[key] === null || normalized[key] === "") {
            normalized[key] = value;
        }
    }
    return normalized;
}

export const parseFile = async (filePath: string): Promise<Record<string, unknown>[]> => {
    const extension = path.extname(filePath).toLowerCase();
    let records: Record<string, unknown>[] = [];

    if (extension === ".csv") {
        const fileContent = fs.readFileSync(filePath, "utf-8");
        records = parse(fileContent, {
            columns: true,
            skip_empty_lines: true,
            trim: true,
            bom: true,
            relax_column_count: true,
        });
    } else if (extension === ".xlsx") {
        const workbook = new ExcelJS.Workbook();
        await workbook.xlsx.readFile(filePath);

        const worksheet = workbook.worksheets[0];
        if (!worksheet) throw new Error("Excel file contains no worksheet.");

        const headers: string[] = [];
        worksheet.getRow(1).eachCell((cell, colNumber) => {
            headers[colNumber - 1] = String(normalizeCell(cell.value) ?? "").trim();
        });

        worksheet.eachRow((row, rowNumber) => {
            if (rowNumber === 1) return;
            const record: Record<string, unknown> = {};
            let hasData = false;
            headers.forEach((header, index) => {
                if (!header) return;
                const val = normalizeCell(row.getCell(index + 1).value);
                record[header] = val;
                if (val !== null && val !== "") hasData = true;
            });
            if (hasData) records.push(record);
        });
    } else {
        throw new Error("Unsupported file format. Please upload CSV or XLSX.");
    }

    if (records.length === 0) throw new Error("File has no data rows.");
    if (records.length > MAX_ROWS) throw new Error(`Max ${MAX_ROWS} rows allowed.`);

    return records.map(normalizeRecord);
};
