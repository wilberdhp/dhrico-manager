// Introducción de la tesis
const { body, item, h1 } = require("./helpers");

const children = [];

children.push(h1("Introducción", false));

children.push(body(
  "Las organizaciones comerciales actuales operan en entornos dinámicos donde la velocidad y la exactitud con que se procesan las ventas, se controla el inventario y se informa la gestión resultan decisivas para su competitividad. La informatización de estos procesos, apoyada en tecnologías web maduras, permite sustituir registros manuales dispersos por sistemas integrados que garantizan consistencia de los datos, control de acceso por roles, trazabilidad de las operaciones y disponibilidad inmediata de indicadores para la toma de decisiones. En este contexto se inscribe el presente trabajo de curso, desarrollado sobre un caso real de negocio: la empresa brasileña de importación y exportación DHRICO I & E."
));

children.push(body(
  "DHRICO I & E (razón social DHRICO Importação e Exportação Ltda., CNPJ 12.345.678/0001-90) es una empresa dedicada a la comercialización de productos electrónicos, accesorios, artículos para el hogar y herramientas, con una matriz en São Paulo (Av. Paulista, 1000) y una filial en Río de Janeiro (Av. Atlântica, 500), ambas con horario de atención de 08:00 a 18:00. La empresa opera con moneda real brasileño (R$), atiende a clientes de distintos tipos —personas naturales, MIPYME, empresas y trabajadores por cuenta propia (TCP)— y gestiona un catálogo con precios de costo, venta al detalle (varejo) y venta al por mayor (atacado)."
));

children.push(body(
  "Antes del desarrollo del sistema, la gestión de ventas e inventarios de la empresa se realizaba de forma manual y dispersa: el control de existencias se llevaba en registros independientes por sucursal, la facturación se emitía en papel sin un correlativo controlado, el descuento aplicable por cada vendedor no estaba sujeto a límites verificables, y no existía un mecanismo de auditoría que registrara quién realizó cada operación. Esta forma de trabajo provocaba errores de stock, demoras en la conciliación contable, imposibilidad de detectar códigos de barras duplicados en el catálogo, facturas con formatos heterogéneos y ausencia de alertas oportunas cuando un producto alcanzaba su nivel mínimo de existencias."
));

children.push(body(
  "La actualidad e importancia de este trabajo residen en que aplica el proceso de desarrollo de software dirigido por casos de uso del Proceso Unificado (RUP) a un problema real del comercio minorista, y en que la solución se construye con una arquitectura web moderna basada en el framework Next.js, que integra en una sola aplicación la interfaz de usuario (frontend) y los servicios de datos (backend), lo que reduce la complejidad del despliegue y agiliza el mantenimiento. Desde el punto de vista económico, la automatización de las ventas y del inventario disminuye pérdidas por errores de registro y por ventas de artículos sin existencia; desde el punto de vista social y organizacional, mejora las condiciones de trabajo del personal y la calidad del servicio al cliente."
));

children.push(body(
  "De la situación descrita se deriva el problema a resolver de la presente investigación: ¿cómo contribuir a la eficiencia y la seguridad de la gestión de ventas e inventarios multiusuario de la empresa DHRICO I & E?"
));

children.push(body(
  "Para dar respuesta al problema se definió como objetivo general: desarrollar DHRICO SalesPro, un sistema web de gestión de ventas e inventarios multiusuario basado en Next.js, que centralice el registro de las operaciones comerciales de las sucursales de DHRICO I & E, garantice la unicidad de la identificación de los productos, el control de acceso por roles con límites de descuento, la emisión de facturas normalizadas y la auditoría de todas las operaciones relevantes."
));

children.push(body(
  "Como objetivos específicos se establecieron los siguientes:", { after: 60 }
));

const objetivos = [
  "Modelar los procesos del negocio de DHRICO I & E mediante casos de uso del negocio, actores, trabajadores y reglas del negocio.",
  "Especificar los requisitos funcionales y no funcionales del sistema y priorizar los casos de uso críticos.",
  "Diseñar la arquitectura de la aplicación y el modelo de datos persistente que soporten la operación multiusuario y multisucursal.",
  "Implementar los módulos del sistema con control de acceso basado en roles, auditoría de operaciones y validaciones de integridad, entre ellas la unicidad del código de barras de los productos.",
  "Validar la propuesta mediante análisis de factibilidad, planificación temporal y ejecución de una estrategia de pruebas de caja blanca y caja negra.",
];
objetivos.forEach((o, i) => children.push(item(`${i + 1}. ${o}`)));

children.push(body("Las tareas investigativas que se acometieron fueron:", { after: 60 }));

const tareas = [
  "Caracterización del negocio de la empresa y de sus procesos de venta, abastecimiento y control de inventario.",
  "Identificación de actores, trabajadores, reglas del negocio y casos de uso del negocio.",
  "Análisis y diseño del sistema con el apoyo del lenguaje de modelado unificado (UML).",
  "Selección y argumentación de las tecnologías de desarrollo: Next.js, React, TypeScript, Prisma, SQLite, NextAuth y Tailwind CSS.",
  "Implementación de los diez módulos funcionales del sistema y de la capa de servicios de datos.",
  "Ejecución del plan de pruebas y estimación del esfuerzo mediante el método de puntos por casos de uso.",
];
tareas.forEach((t, i) => children.push(item(`${i + 1}. ${t}`)));

children.push(body(
  "La estructura del documento es la siguiente: el Capítulo 1 presenta el modelo de negocio, con la descripción de los procesos, las reglas del negocio, los actores y trabajadores, así como los diagramas de casos de uso, de actividades y de objetos del negocio. El Capítulo 2 expone la propuesta de solución: la visión del producto, los requisitos funcionales y no funcionales, los casos de uso del sistema con sus descripciones, el análisis, el diseño y la arquitectura de la implementación. El Capítulo 3 valida la propuesta mediante el análisis de factibilidad, la planificación temporal, la presentación del prototipo y la estrategia y los resultados de las pruebas. Finalmente se relacionan las conclusiones, las recomendaciones, la bibliografía consultada, el glosario de términos y siglas y los anexos."
));

module.exports = children;
