"use client";

import {
  Box,
  Button,
  Divider,
  Flex,
  Grid,
  Heading,
  Input,
  Select,
  Stack,
  Table,
  Tbody,
  Td,
  Text,
  Th,
  Thead,
  Tr,
  useToast,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
} from "@chakra-ui/react";
import { useEffect, useMemo, useState } from "react";
import { api } from "../../lib/api";
import { CountingMode } from "../../types/pricing";

type CompanyPricing = {
  companyId: string;
  platformFee: number;
  monthlyFee: number;
  perSimulationCost: number;
  countingMode: CountingMode;
  qualifiedThreshold?: number | null;
  simulationType?: string | null;
};

type Payment = {
  id: string;
  type: string;
  year?: number | null;
  month?: number | null;
  amount: string;
  paidAt: string;
};

type Simulation = {
  id: string;
  name: string;
  type: string;
  costPerAttempt: number;
  role: { id: string; companyId: string };
};

export default function AdminPage() {
  const toast = useToast();
  const [companyIdPricing, setCompanyIdPricing] = useState("");
  const [companyIdPayments, setCompanyIdPayments] = useState("");
  const [companyIdSims, setCompanyIdSims] = useState("");
  const [companies, setCompanies] = useState<{ companyId: string }[]>([]);
  const [pricing, setPricing] = useState<CompanyPricing | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [simulations, setSimulations] = useState<Simulation[]>([]);
  const [year, setYear] = useState<number>(new Date().getUTCFullYear());
  const [month, setMonth] = useState<number>(new Date().getUTCMonth() + 1);
  const [loading, setLoading] = useState(false);
  const [loadingSims, setLoadingSims] = useState(false);

  const loadPricing = async (cId: string) => {
    setLoading(true);
    try {
      const p = await api.getCompanyPricing(cId);
      setPricing((p as CompanyPricing) ?? null);
    } catch (err) {
      toast({
        title: "Load failed",
        description: (err as Error).message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const loadPayments = async (cId: string) => {
    setLoading(true);
    try {
      const pay = await api.listPayments(cId);
      setPayments((pay as Payment[]) ?? []);
    } catch (err) {
      toast({
        title: "Load payments failed",
        description: (err as Error).message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const loadSimulations = async () => {
    setLoadingSims(true);
    try {
      const sims = await api.listSimulations();
      setSimulations(sims as unknown as Simulation[]);
    } catch (err) {
      toast({
        title: "Load simulations failed",
        description: (err as Error).message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoadingSims(false);
    }
  };

  const handleSimCostSave = async (simId: string, cost: number) => {
    setLoadingSims(true);
    try {
      await api.updateSimulationCost(simId, cost);
      toast({ title: "Simulation updated", status: "success", duration: 2000 });
      await loadSimulations();
    } catch (err) {
      toast({
        title: "Update failed",
        description: (err as Error).message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoadingSims(false);
    }
  };

  const handleSave = async () => {
    if (!companyIdPricing) {
      toast({ title: "CompanyId required", status: "warning" });
      return;
    }
    setLoading(true);
    try {
      await api.updateCompanyPricing(companyIdPricing, pricing);
      toast({ title: "Saved", status: "success", duration: 2000 });
    } catch (err) {
      toast({
        title: "Save failed",
        description: (err as Error).message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleMonthlyDue = async () => {
    if (!companyIdPricing) {
      toast({ title: "CompanyId required", status: "warning" });
      return;
    }
    setLoading(true);
    try {
      const due = await api.monthlyDue({
        companyId: companyIdPricing,
        year,
        month,
        countingMode: pricing?.countingMode,
      });
      toast({
        title: "Monthly due",
        description: `Total: ${due.total} (platform: ${due.platformFeeDue}, monthly: ${due.monthlyFeeDue}, consumption: ${due.consumptionFee})`,
        status: "info",
        duration: 5000,
        isClosable: true,
      });
    } catch (err) {
      toast({
        title: "Monthly due failed",
        description: (err as Error).message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const countingOptions = useMemo(
    () => [
      { value: "AT_LEAST_ONE", label: "At least one" },
      { value: "COMPLETED_ALL", label: "Completed all" },
      { value: "QUALIFIED", label: "Qualified" },
    ],
    []
  );

  const loadCompanies = async () => {
    setLoading(true);
    try {
      const list = await api.listCompanies();
      setCompanies(list);
      if (list.length > 0) {
        if (!companyIdPricing) {
          setCompanyIdPricing(list[0].companyId);
          await loadPricing(list[0].companyId);
        }
        if (!companyIdPayments) {
          setCompanyIdPayments(list[0].companyId);
          await loadPayments(list[0].companyId);
        }
        if (!companyIdSims) {
          setCompanyIdSims(list[0].companyId);
          await loadSimulations();
        }
      }
    } catch (err) {
      toast({
        title: "Load companies failed",
        description: (err as Error).message,
        status: "error",
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  // Load companies on first render
  useEffect(() => {
    void loadCompanies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const SimulationRowComponent = ({ simulation }: { simulation: Simulation }) => {
    const [costPerAttempt, setCostPerAttempt] = useState(
      simulation.costPerAttempt
    );
    return (
      <Tr key={simulation.id}>
        <Td>{simulation.id}</Td>
        <Td>{simulation.name}</Td>
        <Td>{simulation.type}</Td>
        <Td>{simulation.role.companyId}</Td>
        <Td>{simulation.role.id}</Td>
        <Td>
          <Input
            type="number"
            value={costPerAttempt}
            onChange={(e) => setCostPerAttempt(Number(e.target.value))}
          />
        </Td>
        <Td>
          <Button
            size="sm"
            onClick={() => {
              handleSimCostSave(simulation.id, costPerAttempt || 0);
            }}
            isLoading={loadingSims}
          >
            Save
          </Button>
        </Td>
      </Tr>
    );
  };

  return (
    <Box p={10}>
      <Stack spacing={6}>
        <Heading size="lg">Admin Dashboard</Heading>

        <Tabs variant="enclosed">
          <TabList>
            <Tab>Pricing</Tab>
            <Tab>Payments</Tab>
            <Tab>Simulations</Tab>
          </TabList>
          <TabPanels>
            <TabPanel>
              <Stack spacing={4}>
                <Flex gap={4} align="flex-end" wrap="wrap">
                  <Box minW="240px">
                    <Text fontWeight="semibold">Company</Text>
                    <Select
                      placeholder="Select company"
                      value={companyIdPricing}
                      onChange={(e) => {
                        setCompanyIdPricing(e.target.value);
                        if (e.target.value) void loadPricing(e.target.value);
                      }}
                    >
                      {companies.map((c) => (
                        <option key={c.companyId} value={c.companyId}>
                          {c.companyId}
                        </option>
                      ))}
                    </Select>
                  </Box>
                  <Button
                    onClick={() => loadPricing(companyIdPricing)}
                    colorScheme="blue"
                    isLoading={loading}
                  >
                    Load Pricing
                  </Button>
                </Flex>

                <Divider />

                <Heading size="md">Company Pricing</Heading>
                {pricing ? (
                  <Grid
                    templateColumns={{
                      base: "1fr",
                      md: "repeat(2, minmax(0, 1fr))",
                    }}
                    gap={4}
                  >
                    <Box>
                      <Text fontWeight="semibold">Platform Fee</Text>
                      <Input
                        type="number"
                        value={pricing.platformFee}
                        onChange={(e) =>
                          setPricing({
                            ...pricing,
                            platformFee: Number(e.target.value) || 0,
                          })
                        }
                      />
                    </Box>
                    <Box>
                      <Text fontWeight="semibold">Monthly Fee</Text>
                      <Input
                        type="number"
                        value={pricing.monthlyFee}
                        onChange={(e) =>
                          setPricing({
                            ...pricing,
                            monthlyFee: Number(e.target.value) || 0,
                          })
                        }
                      />
                    </Box>
                    <Box>
                      <Text fontWeight="semibold">Per Simulation Fee</Text>
                      <Input
                        type="number"
                        value={pricing.perSimulationCost}
                        onChange={(e) =>
                          setPricing({
                            ...pricing,
                            perSimulationCost: Number(e.target.value) || 0,
                          })
                        }
                      />
                    </Box>
                    <Box>
                      <Text fontWeight="semibold">Counting Mode</Text>
                      <Select
                        value={pricing.countingMode}
                        onChange={(e) =>
                          setPricing({
                            ...pricing,
                            countingMode: e.target.value as CountingMode,
                          })
                        }
                      >
                        {countingOptions.map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                      </Select>
                    </Box>
                    <Box>
                      <Text fontWeight="semibold">Qualified Threshold</Text>
                      <Input
                        type="number"
                        value={pricing.qualifiedThreshold ?? 0}
                        onChange={(e) =>
                          setPricing({
                            ...pricing,
                            qualifiedThreshold: Number(e.target.value) || 0,
                          })
                        }
                        isDisabled={pricing.countingMode !== "QUALIFIED"}
                      />
                    </Box>
                    <Box>
                      <Text fontWeight="semibold">Simulation Type</Text>
                      <Select
                        placeholder="Any"
                        value={pricing.simulationType ?? ""}
                        onChange={(e) =>
                          setPricing({
                            ...pricing,
                            simulationType: e.target.value || null,
                          })
                        }
                      >
                        <option value="DEFAULT">DEFAULT</option>
                        <option value="VOICE">VOICE</option>
                        <option value="EMAIL">EMAIL</option>
                      </Select>
                    </Box>
                  </Grid>
                ) : (
                  <Text>No pricing loaded.</Text>
                )}

                <Flex gap={4} mt={2}>
                  <Button
                    colorScheme="green"
                    onClick={handleSave}
                    isLoading={loading}
                    isDisabled={!pricing}
                  >
                    Save Pricing
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleMonthlyDue}
                    isLoading={loading}
                    isDisabled={!pricing}
                  >
                    Compute Monthly Due
                  </Button>
                </Flex>
              </Stack>
            </TabPanel>

            <TabPanel>
              <Stack spacing={4}>
                <Flex gap={4} align="flex-end" wrap="wrap">
                  <Box minW="240px">
                    <Text fontWeight="semibold">Company</Text>
                    <Select
                      placeholder="Select company"
                      value={companyIdPayments}
                      onChange={(e) => {
                        setCompanyIdPayments(e.target.value);
                        if (e.target.value) void loadPayments(e.target.value);
                      }}
                    >
                      {companies.map((c) => (
                        <option key={c.companyId} value={c.companyId}>
                          {c.companyId}
                        </option>
                      ))}
                    </Select>
                  </Box>
                  <Button
                    onClick={() => loadPayments(companyIdPayments)}
                    colorScheme="blue"
                    isLoading={loading}
                  >
                    Load Payments
                  </Button>
                </Flex>

                <Flex gap={4} wrap="wrap" align="center">
                  <Box>
                    <Text fontWeight="semibold">Year</Text>
                    <Input
                      type="number"
                      value={year}
                      onChange={(e) => setYear(Number(e.target.value))}
                    />
                  </Box>
                  <Box>
                    <Text fontWeight="semibold">Month</Text>
                    <Input
                      type="number"
                      value={month}
                      onChange={(e) => setMonth(Number(e.target.value))}
                    />
                  </Box>
                </Flex>

                <Table size="sm" variant="simple">
                  <Thead>
                    <Tr>
                      <Th>Type</Th>
                      <Th>Year</Th>
                      <Th>Month</Th>
                      <Th>Amount</Th>
                      <Th>Paid At</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {payments.map((p) => (
                      <Tr key={p.id}>
                        <Td>{p.type}</Td>
                        <Td>{p.year ?? "-"}</Td>
                        <Td>{p.month ?? "-"}</Td>
                        <Td>{p.amount}</Td>
                        <Td>{new Date(p.paidAt).toLocaleString()}</Td>
                      </Tr>
                    ))}
                  </Tbody>
                </Table>
              </Stack>
            </TabPanel>

            <TabPanel>
              <Stack spacing={4}>
                <Flex gap={4} align="flex-end" wrap="wrap">
                  <Box minW="240px">
                    <Text fontWeight="semibold">Company</Text>
                    <Select
                      placeholder="Select company"
                      value={companyIdSims}
                      onChange={(e) => setCompanyIdSims(e.target.value)}
                    >
                      {companies.map((c) => (
                        <option key={c.companyId} value={c.companyId}>
                          {c.companyId}
                        </option>
                      ))}
                    </Select>
                  </Box>
                  <Button
                    onClick={loadSimulations}
                    colorScheme="blue"
                    isLoading={loadingSims}
                  >
                    Load Simulations
                  </Button>
                </Flex>

                <Table size="sm" variant="simple">
                  <Thead>
                    <Tr>
                      <Th>ID</Th>
                      <Th>Name</Th>
                      <Th>Type</Th>
                      <Th>Company</Th>
                      <Th>Role</Th>
                      <Th>Cost/Attempt</Th>
                      <Th>Action</Th>
                    </Tr>
                  </Thead>
                  <Tbody>
                    {simulations
                      .filter(
                        (s) =>
                          !companyIdSims || s.role.companyId === companyIdSims
                      )
                      .map((s) => (
                        <SimulationRowComponent key={s.id} simulation={s} />
                      ))}
                  </Tbody>
                </Table>
              </Stack>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Stack>
    </Box>
  );
}
