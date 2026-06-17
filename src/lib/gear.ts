import { createClient } from "@/utils/supabase/server";
import { isSupabaseConfigured } from "@/utils/supabase/config";

// 악기/장비 한 건을 나타내는 타입
export type Gear = {
  id: number;
  name: string;
  brand: string;
  category: string;
  price: number;
  condition: string;
};

// Supabase 가 아직 연결되지 않았을 때 보여줄 데모 데이터
const demoGear: Gear[] = [
  {
    id: 1,
    name: "Stratocaster Player II",
    brand: "Fender",
    category: "Electric Guitar",
    price: 899,
    condition: "New",
  },
  {
    id: 2,
    name: "Les Paul Standard '60s",
    brand: "Gibson",
    category: "Electric Guitar",
    price: 2499,
    condition: "New",
  },
  {
    id: 3,
    name: "SM7B",
    brand: "Shure",
    category: "Microphone",
    price: 399,
    condition: "New",
  },
  {
    id: 4,
    name: "MK-249 MIDI Keyboard",
    brand: "Nektar",
    category: "MIDI Controller",
    price: 129,
    condition: "Used - Good",
  },
  {
    id: 5,
    name: "Katana-100 MkII",
    brand: "Boss",
    category: "Amplifier",
    price: 379,
    condition: "Used - Excellent",
  },
  {
    id: 6,
    name: "TD-17KVX V-Drums",
    brand: "Roland",
    category: "Drums",
    price: 1699,
    condition: "New",
  },
];

// 장비 목록을 가져온다.
// Supabase 자격 증명이 설정되어 있으면 DB 에서 조회하고,
// 그렇지 않으면 데모 데이터를 반환한다. (빌드/개발이 항상 통과하도록)
export async function getGear(): Promise<{ items: Gear[]; source: string }> {
  if (!isSupabaseConfigured) {
    return { items: demoGear, source: "demo" };
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("gear")
      .select("id, name, brand, category, price, condition")
      .order("id", { ascending: true });

    if (error || !data || data.length === 0) {
      // 테이블이 아직 없거나 비어 있으면 데모 데이터로 폴백한다.
      return { items: demoGear, source: "demo" };
    }

    return { items: data as Gear[], source: "supabase" };
  } catch {
    return { items: demoGear, source: "demo" };
  }
}
