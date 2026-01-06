/**
 * @typedef Task
 * @property {string} id
 * @property {string} title
 * @property {string} description
 * @property {boolean} completed
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 *  @typedef {Object} ApiResponse
 *  @template T
 *  @property {boolean} success
 *  @property {T} data
 *  @property {string | null} message
 */

/**
 *  @class
 *  @public
 */
export class TaskService {
  /**
   *  @type {URL}
   *  @property baseUrl
   */
  baseUrl = new URL("http://127.0.0.1:8000/tasks");

  /**
   * @async
   * @returns {Promise<ApiResponse<Task[]>>}
   */
  async getAllTasks() {
    try {
      const response = await fetch(this.baseUrl);
      if (!response.ok) {
        throw new Error("Error en el servidor, vuelve a intentarlode nuevo");
      }

      const tasks = await response.json();
      return {
        success: true,
        data: tasks,
        message: "Retrieved all tasks",
      };
    } catch (_e) {
      return {
        success: false,
        data: [],
        message: e.message,
      };
    }
  }
}
