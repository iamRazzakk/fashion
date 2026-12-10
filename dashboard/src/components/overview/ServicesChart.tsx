"use client";

import {
    Bar,
    BarChart,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";


interface ServiceItem {
    service: string;
    count: number;
    color: string;
}

interface ServicesChartProps {
    data?: ServiceItem[];
    totalRequests?: number;
    isLoading?: boolean;
}

export default function ServicesChart({ data, totalRequests, isLoading }: ServicesChartProps) {
    const chartData = data && data.length > 0 ? data : [];
    const maxCount = Math.max(...chartData.map((d) => d.count), 5);
    const totalCount = totalRequests ?? chartData.reduce((acc, cur) => acc + cur.count, 0);

    return (
        <div className="lg:col-span-4 bg-[#FFFFFF] border border-[#E5E7EB] rounded-2xl p-6 shadow-xs flex flex-col justify-between">
            <div>
                <h2 className="text-base font-bold text-gray-900">Requests by Service</h2>
                <p className="text-xs text-gray-500 font-medium mt-0.5">This month</p>
            </div>

            {chartData.length === 0 ? (
                <div className="h-[210px] w-full flex items-center justify-center text-xs text-gray-400">
                    No service requests recorded yet.
                </div>
            ) : (
                <div className="h-[210px] w-full my-2">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart
                            layout="vertical"
                            data={chartData}
                            margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
                            barSize={12}
                        >
                        <XAxis
                            type="number"
                            axisLine={false}
                            tickLine={false}
                            domain={[0, Math.ceil(maxCount * 1.2)]}
                            tick={{ fill: "#6B7280", fontSize: 11 }}
                        />
                        <YAxis
                            type="category"
                            dataKey="service"
                            axisLine={false}
                            tickLine={false}
                            tick={{ fill: "#374151", fontSize: 12, fontWeight: 500 }}
                            width={75}
                        />
                        <Tooltip
                            formatter={(val: number) => [`${val} requests`, "Count"]}
                        />
                        <Bar dataKey="count" radius={[6, 6, 6, 6]}>
                            {chartData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                        </Bar>
                    </BarChart>
                </ResponsiveContainer>
            </div>
            )}

            <div className="pt-3 border-t border-gray-300/60 flex items-center justify-between text-sm font-semibold">
                <span className="text-gray-500">Total requests</span>
                <span className="text-gray-900 font-bold text-lg">{totalCount}</span>
            </div>
        </div>
    );
}
