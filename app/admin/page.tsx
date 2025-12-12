"use client";

import {
  Box,
  Button,
  Card,
  CardBody,
  CardHeader,
  Divider,
  Grid,
  Heading,
  HStack,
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

  const simulationTypeOptions = useMemo(
    () => [
      { value: "DEFAULT", label: "Default" },
      { value: "VOICE", label: "Voice" },
      { value: "EMAIL", label: "Email" },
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
            color="white"
            _placeholder={{ color: "whiteAlpha.700" }}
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
    <Box p={10} color="white">
      <Stack spacing={6}>
        <Stack spacing={2}>
          <Text fontSize="sm" color="white" letterSpacing="0.08em">
            ADMIN
          </Text>
          <Heading size="lg" color="white">
            Dashboard
          </Heading>
          <Text color="white">
            Manage pricing, payments, and simulations for your companies.
          </Text>
        </Stack>

        <Tabs variant="enclosed">
          <TabList>
            <Tab>Pricing</Tab>
            <Tab>Payments</Tab>
            <Tab>Simulations</Tab>
          </TabList>
          <TabPanels>
            <TabPanel>
              <Stack spacing={4}>
                <Card bg="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.06)">
                  <CardHeader>
                    <Stack spacing={1}>
                      <Text fontSize="sm" color="white" letterSpacing="0.08em">
                        COMPANY
                      </Text>
                      <Heading size="md" color="white">
                        Select Company
                      </Heading>
                    </Stack>
                  </CardHeader>
                  <Divider borderColor="rgba(255,255,255,0.08)" />
                  <CardBody>
                    <HStack spacing={4} align="flex-end" flexWrap="wrap">
                      <Box minW="260px">
                        <Text fontWeight="semibold" color="white">
                          Company
                        </Text>
                        <Select
                          placeholder="Select company"
                          value={companyIdPricing}
                          onChange={(e) => {
                            setCompanyIdPricing(e.target.value);
                            if (e.target.value) void loadPricing(e.target.value);
                          }}
                          bg="black"
                          borderColor="rgba(255,255,255,0.2)"
                          color="white"
                          _placeholder={{ color: "whiteAlpha.700" }}
                          sx={{ option: { backgroundColor: "black", color: "white" } }}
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
                        color="white"
                      >
                        Load Pricing
                      </Button>
                    </HStack>
                  </CardBody>
                </Card>

                <Card bg="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.06)">
                  <CardHeader>
                    <Heading size="md" color="white">
                      Company Pricing
                    </Heading>
                  </CardHeader>
                  <Divider borderColor="rgba(255,255,255,0.08)" />
                  <CardBody>
                    {pricing ? (
                      <Grid
                        templateColumns={{ base: "1fr", md: "repeat(2, minmax(0, 1fr))" }}
                        gap={4}
                      >
                        <Box>
                          <Text fontWeight="semibold" color="white">
                            Platform Fee
                          </Text>
                          <Input
                            type="number"
                            value={pricing.platformFee}
                            onChange={(e) =>
                              setPricing({
                                ...pricing,
                                platformFee: Number(e.target.value) || 0,
                              })
                            }
                            bg="rgba(255,255,255,0.04)"
                            borderColor="rgba(255,255,255,0.08)"
                            color="white"
                            _placeholder={{ color: "whiteAlpha.700" }}
                          />
                        </Box>
                        <Box>
                          <Text fontWeight="semibold" color="white">
                            Monthly Fee
                          </Text>
                          <Input
                            type="number"
                            value={pricing.monthlyFee}
                            onChange={(e) =>
                              setPricing({
                                ...pricing,
                                monthlyFee: Number(e.target.value) || 0,
                              })
                            }
                            bg="rgba(255,255,255,0.04)"
                            borderColor="rgba(255,255,255,0.08)"
                            color="white"
                            _placeholder={{ color: "whiteAlpha.700" }}
                          />
                        </Box>
                        <Box>
                          <Text fontWeight="semibold" color="white">
                            Per Simulation Fee
                          </Text>
                          <Input
                            type="number"
                            value={pricing.perSimulationCost}
                            onChange={(e) =>
                              setPricing({
                                ...pricing,
                                perSimulationCost: Number(e.target.value) || 0,
                              })
                            }
                            bg="rgba(255,255,255,0.04)"
                            borderColor="rgba(255,255,255,0.08)"
                            color="white"
                            _placeholder={{ color: "whiteAlpha.700" }}
                          />
                        </Box>
                        <Box>
                          <Text fontWeight="semibold" color="white">
                            Counting Mode
                          </Text>
                          <Select
                            value={pricing.countingMode}
                            onChange={(e) =>
                              setPricing({
                                ...pricing,
                                countingMode: e.target.value as CountingMode,
                              })
                            }
                            bg="black"
                            borderColor="rgba(255,255,255,0.2)"
                            color="white"
                            _placeholder={{ color: "whiteAlpha.700" }}
                            sx={{ option: { backgroundColor: "black", color: "white" } }}
                          >
                            {countingOptions.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </Select>
                        </Box>
                        <Box>
                          <Text fontWeight="semibold" color="white">
                            Qualified Threshold
                          </Text>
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
                            bg="rgba(255,255,255,0.04)"
                            borderColor="rgba(255,255,255,0.08)"
                            color="white"
                            _placeholder={{ color: "whiteAlpha.700" }}
                          />
                        </Box>
                        <Box>
                          <Text fontWeight="semibold" color="white">
                            Simulation Type
                          </Text>
                          <Select
                            placeholder="Any"
                            value={pricing.simulationType ?? ""}
                            onChange={(e) =>
                              setPricing({
                                ...pricing,
                                simulationType: e.target.value || null,
                              })
                            }
                            bg="black"
                            borderColor="rgba(255,255,255,0.2)"
                            color="white"
                            _placeholder={{ color: "whiteAlpha.700" }}
                            sx={{ option: { backgroundColor: "black", color: "white" } }}
                          >
                            {simulationTypeOptions.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                            <option value="">Any</option>
                          </Select>
                        </Box>
                      </Grid>
                    ) : (
                      <Text color="white">No pricing loaded.</Text>
                    )}
                  </CardBody>
                </Card>

                <HStack spacing={4} mt={2} flexWrap="wrap">
                  <Button
                    colorScheme="green"
                    onClick={handleSave}
                    isLoading={loading}
                    isDisabled={!pricing}
                    color="white"
                  >
                    Save Pricing
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleMonthlyDue}
                    isLoading={loading}
                    isDisabled={!pricing}
                    color="white"
                    borderColor="white"
                  >
                    Compute Monthly Due
                  </Button>
                </HStack>
              </Stack>
            </TabPanel>

            <TabPanel>
              <Stack spacing={4}>
                <Card bg="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.06)">
                  <CardHeader>
                    <Stack spacing={1}>
                      <Text fontSize="sm" color="white" letterSpacing="0.08em">
                        COMPANY
                      </Text>
                      <Heading size="md" color="white">
                        Select Company
                      </Heading>
                    </Stack>
                  </CardHeader>
                  <Divider borderColor="rgba(255,255,255,0.08)" />
                  <CardBody>
                    <HStack spacing={4} align="flex-end" flexWrap="wrap">
                      <Box minW="260px">
                        <Text fontWeight="semibold" color="white">
                          Company
                        </Text>
                        <Select
                          placeholder="Select company"
                          value={companyIdPayments}
                          onChange={(e) => {
                            setCompanyIdPayments(e.target.value);
                            if (e.target.value) void loadPayments(e.target.value);
                          }}
                          bg="black"
                          borderColor="rgba(255,255,255,0.2)"
                          color="white"
                          _placeholder={{ color: "whiteAlpha.700" }}
                          sx={{ option: { backgroundColor: "black", color: "white" } }}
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
                        color="white"
                      >
                        Load Payments
                      </Button>
                    </HStack>
                  </CardBody>
                </Card>

                <Card bg="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.06)">
                  <CardHeader>
                    <Heading size="sm" color="white">
                      Filters
                    </Heading>
                  </CardHeader>
                  <Divider borderColor="rgba(255,255,255,0.08)" />
                  <CardBody>
                    <HStack spacing={4} wrap="wrap" align="center">
                      <Box>
                        <Text fontWeight="semibold" color="white">
                          Year
                        </Text>
                        <Input
                          type="number"
                          value={year}
                          onChange={(e) => setYear(Number(e.target.value))}
                          bg="rgba(255,255,255,0.04)"
                          borderColor="rgba(255,255,255,0.08)"
                          color="white"
                          _placeholder={{ color: "whiteAlpha.700" }}
                        />
                      </Box>
                      <Box>
                        <Text fontWeight="semibold" color="white">
                          Month
                        </Text>
                        <Input
                          type="number"
                          value={month}
                          onChange={(e) => setMonth(Number(e.target.value))}
                          bg="rgba(255,255,255,0.04)"
                          borderColor="rgba(255,255,255,0.08)"
                          color="white"
                          _placeholder={{ color: "whiteAlpha.700" }}
                        />
                      </Box>
                    </HStack>
                  </CardBody>
                </Card>

                <Card bg="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.06)">
                  <CardHeader>
                    <Heading size="md" color="white">
                      Payments
                    </Heading>
                  </CardHeader>
                  <Divider borderColor="rgba(255,255,255,0.08)" />
                  <CardBody>
                    <Table size="sm" variant="simple" color="white">
                      <Thead>
                        <Tr>
                          <Th color="white">Type</Th>
                          <Th color="white">Year</Th>
                          <Th color="white">Month</Th>
                          <Th color="white">Amount</Th>
                          <Th color="white">Paid At</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {payments.map((p) => (
                          <Tr key={p.id}>
                            <Td color="white">{p.type}</Td>
                            <Td color="white">{p.year ?? "-"}</Td>
                            <Td color="white">{p.month ?? "-"}</Td>
                            <Td color="white">{p.amount}</Td>
                            <Td color="white">{new Date(p.paidAt).toLocaleString()}</Td>
                          </Tr>
                        ))}
                      </Tbody>
                    </Table>
                  </CardBody>
                </Card>
              </Stack>
            </TabPanel>

            <TabPanel>
              <Stack spacing={4}>
                <Card bg="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.06)">
                  <CardHeader>
                    <Stack spacing={1}>
                      <Text fontSize="sm" color="white" letterSpacing="0.08em">
                        COMPANY
                      </Text>
                      <Heading size="md" color="white">
                        Select Company
                      </Heading>
                    </Stack>
                  </CardHeader>
                  <Divider borderColor="rgba(255,255,255,0.08)" />
                  <CardBody>
                    <HStack spacing={4} align="flex-end" flexWrap="wrap">
                      <Box minW="260px">
                        <Text fontWeight="semibold" color="white">
                          Company
                        </Text>
                        <Select
                          placeholder="Select company"
                          value={companyIdSims}
                          onChange={(e) => setCompanyIdSims(e.target.value)}
                          bg="black"
                          borderColor="rgba(255,255,255,0.2)"
                          color="white"
                          _placeholder={{ color: "whiteAlpha.700" }}
                          sx={{ option: { backgroundColor: "black", color: "white" } }}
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
                        color="white"
                      >
                        Load Simulations
                      </Button>
                    </HStack>
                  </CardBody>
                </Card>

                <Card bg="rgba(255,255,255,0.02)" border="1px solid rgba(255,255,255,0.06)">
                  <CardHeader>
                    <Heading size="md" color="white">
                      Simulations
                    </Heading>
                  </CardHeader>
                  <Divider borderColor="rgba(255,255,255,0.08)" />
                  <CardBody>
                    <Table size="sm" variant="simple" color="white">
                      <Thead>
                        <Tr>
                          <Th color="white">ID</Th>
                          <Th color="white">Name</Th>
                          <Th color="white">Type</Th>
                          <Th color="white">Company</Th>
                          <Th color="white">Role</Th>
                          <Th color="white">Cost/Attempt</Th>
                          <Th color="white">Action</Th>
                        </Tr>
                      </Thead>
                      <Tbody>
                        {simulations
                          .filter(
                            (s) => !companyIdSims || s.role.companyId === companyIdSims
                          )
                          .map((s) => (
                            <SimulationRowComponent key={s.id} simulation={s} />
                          ))}
                      </Tbody>
                    </Table>
                  </CardBody>
                </Card>
              </Stack>
            </TabPanel>
          </TabPanels>
        </Tabs>
      </Stack>
    </Box>
  );
}
